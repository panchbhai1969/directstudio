import { NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';

// Initialize OAuth client with only client ID
const iosAuthClient = new OAuth2Client({
  clientId: process.env.GOOGLE_IOS_CLIENT_ID
});

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // Verify the token
    const ticket = await iosAuthClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_IOS_CLIENT_ID
    });

    const payload = ticket.getPayload();
    
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token payload' }, { status: 401 });
    }

    // Return user info
    return NextResponse.json({
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture
      }
    });

  } catch (error) {
    console.error('Token verification failed:', error);
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}