import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getTemporaryS3Url } from '@/lib/s3-temporary-links';
import { createClient } from '@/lib/supabase/server';


const s3Client = new S3Client({
    region: process.env.CREDAWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || '',
    },
  });

export async function POST(request: NextRequest) {
    try {
        const { prompt, movieId } = await request.json();

        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Call the external API to generate the sound
        const response = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt, duration: 10 }),
        });

        if (!response.ok) {
            throw new Error('Failed to generate sound');
        }

        const data = await response.json();
        const soundBuffer = Buffer.from(data.sound, 'base64');

        // Calculate MD5 hash for the buffer
        const md5hash = crypto.createHash('md5').update(soundBuffer).digest('hex');
        console.log(`Generated sound MD5 hash: ${md5hash}`);

        // Define S3 bucket and file name
        const bucketName = process.env.CREDAWS_BUCKET_NAME;
        const fileName = `users/${user.id}/movies/${movieId}/media/${md5hash}.mp3`;

        // Upload the sound to S3
        const putCommand = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: soundBuffer,
            ContentType: 'audio/mpeg',
        });
        await s3Client.send(putCommand);

        // Get a signed URL for the uploaded sound
        const signedUrl = await getTemporaryS3Url(fileName, bucketName || "", 3600);
        console.log(signedUrl)
        // Send the response back
        return NextResponse.json({
            md5hash,
            signedUrl,
        });
    } catch (error) {
        console.error('Error generating sound:', error);
        return NextResponse.json({ error: 'Failed to generate sound' }, { status: 500 });
    }
}
