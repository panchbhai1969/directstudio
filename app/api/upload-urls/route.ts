import { NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import { generateUploadUrls } from '@/lib/s3';
import { headers } from 'next/headers';

const iosAuthClient = new OAuth2Client({
  clientId: process.env.GOOGLE_IOS_CLIENT_ID
});

export async function GET(request: Request) {
  try {
    // Get and verify the token from headers
    const headersList = await headers();
    const userID = (headersList).get('clientID');
    const md5Hash = (headersList).get('md5');
    if(!userID) return NextResponse.json({ error: 'No user ID provided' }, { status: 401 });
    
    if (!md5Hash) return NextResponse.json({ error: 'No md5 hash provided' }, { status: 401 });
    const uploadUrls = await generateUploadUrls(userID, md5Hash);
    
    return NextResponse.json(uploadUrls);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}
