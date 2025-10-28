import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    // Check if Razorpay secret is configured
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay secret not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    
    const { 
      razorpay_payment_id, 
      razorpay_order_id,
      razorpay_signature,
    } = body;

    // Validate required parameters
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { 
          error: 'Missing required parameters',
          verified: false 
        },
        { status: 400 }
      );
    }

    // Generate signature using HMAC SHA256
    const body_to_sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body_to_sign)
      .digest('hex');

    // Compare signatures
    const is_verified = generated_signature === razorpay_signature;

    if (!is_verified) {
      return NextResponse.json(
        { 
          verified: false,
          message: 'Payment verification failed'
        },
        { status: 200 }
      );
    }

    // Payment is verified, update database
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized', verified: true },
        { status: 401 }
      );
    }

    // Update payment record in database using the function
    const { data: paymentData, error: updateError } = await supabase
      .rpc('verify_payment', {
        p_order_id: razorpay_order_id,
        p_payment_id: razorpay_payment_id,
        p_user_id: user.id
      });

    if (updateError) {
      console.error('Error updating payment:', updateError);
      // Payment is verified but database update failed
      return NextResponse.json(
        { 
          verified: true,
          message: 'Payment verified but database update failed',
          payment_update_failed: true
        },
        { status: 200 }
      );
    }

    // Get the first payment record (RPC returns an array)
    const payment = paymentData && paymentData.length > 0 ? paymentData[0] : null;

    if (!payment) {
      console.error('No payment found to update for order:', razorpay_order_id);
      return NextResponse.json(
        { 
          verified: true,
          message: 'Payment verified but no matching payment found in database',
          payment_update_failed: true
        },
        { status: 200 }
      );
    }

    console.log('Payment verified and updated:', payment);

    return NextResponse.json(
      { 
        verified: true,
        message: 'Payment verified successfully',
        payment: {
          id: payment.payment_id,
          amount: payment.payment_amount,
          currency: payment.payment_currency,
          payment_type: payment.payment_type,
          project_hash: payment.payment_project_hash
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error verifying Razorpay signature:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        verified: false 
      },
      { status: 500 }
    );
  }
}