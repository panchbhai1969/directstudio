import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createClient } from '@/lib/supabase/server';
import { getTemporaryS3Url } from '@/lib/s3-temporary-links';

const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || '',
  },
});

const bucketName = process.env.CREDAWS_BUCKET_NAME || '';

export async function POST(req: NextRequest) {
  try {
    const ticket = await req.json();
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ticketId = uuidv4();
    const ticketKey = `tickets/${user.id}/tickets.json`;

    const fileToUpload = {
      tickets: ticket,
    }

    const putCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: ticketKey,
      Body: JSON.stringify(fileToUpload),
      ContentType: 'application/json',
    });

    await s3Client.send(putCommand);
    const temporaryUrl = await getTemporaryS3Url(ticketKey, bucketName, 3600);
    return NextResponse.json({ message: 'Ticket created', ticketUrl: temporaryUrl }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error creating ticket' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const ticketKey = `tickets/${user.id}/tickets.json`;

    const url = await getTemporaryS3Url(ticketKey, bucketName, 3600);
    // console.log(url)
    return NextResponse.json({ ticketUrl: url }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Error retrieving ticket' }, { status: 500 });
  }
}
