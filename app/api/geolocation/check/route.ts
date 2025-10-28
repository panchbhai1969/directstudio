import { NextRequest, NextResponse } from 'next/server';
import { getCountryCode } from '@/lib/geolocation';

export async function GET(req: NextRequest) {
  try {
    const countryCode = await getCountryCode(req);
    
    return NextResponse.json({ 
      countryCode 
    }, {
      headers: {
        'Cache-Control': 'private, max-age=3600' // Cache for 1 hour
      }
    });
  } catch (error) {
    console.error('Geolocation check error:', error);
    return NextResponse.json({ 
      countryCode: 'US' 
    });
  }
}