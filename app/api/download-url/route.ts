// app/api/signed-url/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || '',
  },
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    console.log(url)
    // Parse S3 URL to get bucket and key
    const parsedUrl = new URL(url);
    const bucket = parsedUrl.hostname.split('.')[0];
    const key = parsedUrl.pathname.substring(1);

    // Create command for getting object
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    // Generate signed URL
    const signedUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 3600, // URL expires in 1 hour
    });

    return NextResponse.json({ signedUrl });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate signed URL' },
      { status: 500 }
    );
  }
}