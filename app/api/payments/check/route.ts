import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const projectHash = searchParams.get('projectHash');
        const paymentType = searchParams.get('paymentType') || 'project_export';

        if (!projectHash) {
            return NextResponse.json(
                { error: 'Project hash is required' },
                { status: 400 }
            );
        }

        // Get authenticated user
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Check if payment exists for this project
        const { data: payment, error: paymentError } = await supabase
            .from('payments')
            .select('id, amount, currency, status, completed_at, payment_id, order_id')
            .eq('user_id', user.id)
            .eq('project_hash', projectHash)
            .eq('payment_type', paymentType)
            .eq('status', 'completed')
            .maybeSingle();

        if (paymentError) {
            console.error('Error checking payment:', paymentError);
            return NextResponse.json(
                { error: 'Failed to check payment status' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            paid: !!payment,
            payment: payment ? {
                id: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                completed_at: payment.completed_at,
                payment_id: payment.payment_id,
                order_id: payment.order_id
            } : null
        });

    } catch (error) {
        console.error('Payment check error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}