import { NextRequest, NextResponse } from 'next/server';
import { getCountryCode } from '@/lib/geolocation';

export async function GET(req: NextRequest) {
  try {
    const countryCode = await getCountryCode(req);
    
    let pricing;
    if (countryCode === 'IN') {
      pricing = {
        currency: 'INR',
        amount: 180,
        displayAmount: '₹180',
        countryCode: 'IN'
      };
    } else {
      pricing = {
        currency: 'USD',
        amount: 2,
        displayAmount: '$2.00',
        countryCode: countryCode
      };
    }
    
    return NextResponse.json(pricing, {
      headers: {
        'Cache-Control': 'private, max-age=3600' // Cache for 1 hour
      }
    });
  } catch (error) {
    console.error('Pricing API error:', error);
    return NextResponse.json({
      currency: 'USD',
      amount: 2,
      displayAmount: '$2.00',
      countryCode: 'US'
    });
  }
}