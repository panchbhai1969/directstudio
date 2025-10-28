import Razorpay from 'razorpay';
import { NextResponse, NextRequest } from 'next/server';
import { v4 as uuid4 } from 'uuid';
import { createClient } from '@/lib/supabase/server';
import { getCountryCode } from '@/lib/geolocation';

export async function POST(req: NextRequest) {
    const body = await req.json();
    try {
        const instance = new Razorpay({ 
            key_id: process.env.RAZORPAY_KEY_ID || '', 
            key_secret: process.env.RAZORPAY_KEY_SECRET || '' 
        });
        
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userID = user.id;

        // Determine amount based on payment type
        let amount = Math.round(parseFloat(body.creditValueConverted || '0') * 100);
        let currency = body.currency || 'USD';
        let notes: any = {
            userID: userID.toString(),
            creditValue: body.creditValue,
        };

        // Handle project export payments with geo-based pricing
        if (body.paymentType === 'project_export' && body.projectHash) {
            const countryCode = await getCountryCode(req);
            
            if (countryCode === 'IN') {
                // India pricing: ₹180
                amount = 18000; // 180 INR in paise
                currency = 'INR';
            } else {
                // Rest of world: $2 USD
                amount = 200; // $2 USD in cents
                currency = 'USD';
            }
            
            notes.projectHash = body.projectHash;
            notes.paymentType = 'project_export';
            notes.countryCode = countryCode;
        }

        const order = await instance.orders.create({
            amount: amount,
            currency: currency,
            receipt: `rcpt#${uuid4().slice(0, 24)}`,
            notes: notes
        });

        // Store payment record in database for project exports
        if (body.paymentType === 'project_export' && body.projectHash) {
            // Use the database function to create payment record
            const { data: paymentData, error: paymentError } = await supabase
                .rpc('create_payment_record', {
                    p_user_id: userID,
                    p_gateway: 'razorpay',
                    p_order_id: order.id,
                    p_amount: amount / 100, // Store in actual currency units
                    p_currency: currency,
                    p_payment_type: 'project_export',
                    p_project_hash: body.projectHash,
                    p_metadata: { 
                        notes: order.notes,
                        receipt: order.receipt
                    }
                });

            if (paymentError) {
                console.error('Error creating payment record:', paymentError);
                console.error('User ID:', userID);
                console.error('Payment data attempted:', {
                    user_id: userID,
                    project_hash: body.projectHash,
                    order_id: order.id
                });
                // Continue anyway - payment can still be processed
            } else {
                console.log('Payment record created successfully:', paymentData);
            }
        }

        return NextResponse.json({ order, rz_id: process.env.RAZORPAY_KEY_ID }, { status: 200 });
    } catch (error) {
        console.log(error)
        return NextResponse.json({ error: `Error creating order: ${error}` }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}


// Example usage:


