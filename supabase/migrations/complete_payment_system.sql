-- Complete Payment System Setup for Timora Screen Recorder
-- This creates the payments table, indexes, RLS policies, and functions

-- 1. Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Payment gateway information
    gateway TEXT, -- 'razorpay', 'stripe', etc.
    payment_id TEXT, -- Gateway's payment ID
    order_id TEXT, -- Gateway's order ID
    
    -- Payment details
    amount NUMERIC NOT NULL,
    currency TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    
    -- Payment type and purpose
    payment_type TEXT, -- 'project_export', 'subscription', 'credits', etc.
    project_hash TEXT, -- For project exports (MD5 hash)
    metadata JSONB, -- Flexible field for additional data
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 2. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_payments_user_project ON public.payments(user_id, project_hash);
CREATE INDEX IF NOT EXISTS idx_payments_payment_id ON public.payments(payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payments(created_at DESC);

-- Create unique partial index to ensure only one completed payment per project per user
CREATE UNIQUE INDEX IF NOT EXISTS unique_completed_project_payment 
    ON public.payments(user_id, project_hash, payment_type) 
    WHERE status = 'completed' AND payment_type = 'project_export';

-- 3. Enable RLS
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can insert own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can update own payments" ON public.payments;
DROP POLICY IF EXISTS "Service role can manage payments" ON public.payments;
DROP POLICY IF EXISTS "Service role full access" ON public.payments;

-- 5. Create RLS policies
-- Policy: Users can view their own payments
CREATE POLICY "Users can view own payments" ON public.payments
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own payments (for pending status)
CREATE POLICY "Users can insert own payments" ON public.payments
    FOR INSERT
    WITH CHECK (
        auth.uid() = user_id 
        AND status = 'pending'
    );

-- Policy: Users can update their own pending payments to completed
CREATE POLICY "Users can update own payments" ON public.payments
    FOR UPDATE
    USING (
        auth.uid() = user_id
        AND status = 'pending'
    )
    WITH CHECK (
        auth.uid() = user_id
        AND (status = 'completed' OR status = 'failed')
    );

-- 6. Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 7. Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_payments_updated_at ON public.payments;
CREATE TRIGGER update_payments_updated_at 
    BEFORE UPDATE ON public.payments
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 8. Create function to insert payment records with elevated privileges
-- Drop existing function first to avoid signature conflicts
DROP FUNCTION IF EXISTS public.create_payment_record(uuid, text, text, numeric, text, text, text, jsonb);

CREATE FUNCTION public.create_payment_record(
    p_user_id UUID,
    p_gateway TEXT,
    p_order_id TEXT,
    p_amount NUMERIC,
    p_currency TEXT,
    p_payment_type TEXT,
    p_project_hash TEXT,
    p_metadata JSONB DEFAULT NULL
)
RETURNS TABLE(
    id UUID,
    user_id UUID,
    order_id TEXT,
    status TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Verify the user is authenticated and matches the user_id
    IF auth.uid() IS NULL OR auth.uid() != p_user_id THEN
        RAISE EXCEPTION 'Unauthorized: User must be authenticated and can only create their own payments';
    END IF;

    -- Insert the payment record
    RETURN QUERY
    INSERT INTO public.payments (
        user_id,
        gateway,
        order_id,
        amount,
        currency,
        status,
        payment_type,
        project_hash,
        metadata
    )
    VALUES (
        p_user_id,
        p_gateway,
        p_order_id,
        p_amount,
        p_currency,
        'pending',
        p_payment_type,
        p_project_hash,
        p_metadata
    )
    RETURNING 
        payments.id,
        payments.user_id,
        payments.order_id,
        payments.status,
        payments.created_at;
END;
$$;

-- 9. Create function to verify and update payment status
-- Drop existing function first to avoid signature conflicts
DROP FUNCTION IF EXISTS public.verify_payment(text, text, uuid);

CREATE FUNCTION public.verify_payment(
    p_order_id TEXT,
    p_payment_id TEXT,
    p_user_id UUID
)
RETURNS TABLE(
    payment_id UUID,
    payment_amount NUMERIC,
    payment_currency TEXT,
    payment_type TEXT,
    payment_project_hash TEXT,
    payment_status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Update the payment record
    RETURN QUERY
    UPDATE public.payments
    SET 
        payment_id = p_payment_id,
        status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
    WHERE 
        payments.order_id = p_order_id
        AND payments.user_id = p_user_id
        AND payments.status = 'pending'
    RETURNING 
        payments.id AS payment_id,
        payments.amount AS payment_amount,
        payments.currency AS payment_currency,
        payments.payment_type,
        payments.project_hash AS payment_project_hash,
        payments.status AS payment_status;
END;
$$;

-- 10. Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.create_payment_record TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_payment TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column TO authenticated;

-- 11. Add helpful comments
COMMENT ON TABLE public.payments IS 'Stores all payment transactions for different purposes including project exports';
COMMENT ON COLUMN public.payments.project_hash IS 'MD5 hash of the project for export payments';
COMMENT ON COLUMN public.payments.payment_type IS 'Type of payment: project_export, subscription, credits, etc.';
COMMENT ON FUNCTION public.create_payment_record IS 'Creates a payment record for the authenticated user with proper authorization checks';
COMMENT ON FUNCTION public.verify_payment IS 'Verifies and updates payment status from pending to completed';

-- 12. Ensure proper permissions on the table
GRANT SELECT ON public.payments TO authenticated;
GRANT INSERT ON public.payments TO authenticated;
GRANT UPDATE ON public.payments TO authenticated;