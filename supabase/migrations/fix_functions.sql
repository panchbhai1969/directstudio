-- Fix for ambiguous column reference in verify_payment function
-- Run this to update the existing functions

-- 1. Drop existing functions
DROP FUNCTION IF EXISTS public.verify_payment(text, text, uuid);
DROP FUNCTION IF EXISTS public.create_payment_record(uuid, text, text, numeric, text, text, text, jsonb);

-- 2. Recreate verify_payment with renamed return columns to avoid ambiguity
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

-- 3. Recreate create_payment_record function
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

-- 4. Grant permissions
GRANT EXECUTE ON FUNCTION public.create_payment_record TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_payment TO authenticated;