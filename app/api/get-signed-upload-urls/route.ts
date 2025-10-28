import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || '',
  },
});

export async function GET(request: Request) {
  try {
    // Get the key from query parameters
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    
    // Get user ID from headers for authorization
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    
    if (!key) {
      return NextResponse.json({ error: 'No key provided' }, { status: 400 });
    }
    
    // Create a unique file path using userID and key
    const filePath = `users/${user.id}/${key}`;

    console.log(filePath)
    
    // Create the command for putting an object in S3
    const command = new PutObjectCommand({
      Bucket: process.env.CREDAWS_BUCKET_NAME || '',
      Key: filePath,
      ContentType: 'application/octet-stream', // Set appropriate content type or use request headers
    });
    
    // Generate a signed URL that expires in 15 minutes (900 seconds)
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 });
    
    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    console.error('Error generating signed upload URL:', error);
    return NextResponse.json({ error: 'Failed to generate upload URL' }, { status: 500 });
  }
}