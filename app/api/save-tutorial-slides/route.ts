import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';


import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

const s3Client = new S3Client({
    region: process.env.CREDAWS_REGION!,
    credentials: {
        accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
    },
});

export async function POST(req: NextRequest) {
    try {
        const { slides, md5Hash, slideTitle } = await req.json();
        console.log(slideTitle)
        if (!slides || !md5Hash || !slideTitle) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }

        const bucketName = process.env.CREDAWS_PUBLIC_BUCKET_NAME;
        if (!bucketName) {
            throw new Error('CREDAWS_PUBLIC_BUCKET_NAME is not defined');
        }
        const slideObjects = slides.map((slide: any) => {
            const timestamp = slide.timestamp;
            const base64Image = slide.base64Image;

            if (!base64Image.startsWith("https")) {
                const imageBuffer = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ""), 'base64');
                const imageKey = `slides/${md5Hash}/${timestamp}.webp`;

                // Upload image to S3
                s3Client.send(new PutObjectCommand({
                    Bucket: bucketName,
                    Key: imageKey,
                    Body: imageBuffer,
                    ContentEncoding: 'base64',
                    ContentType: 'image/webp'
                }));

                // Replace base64 with S3 location
                slide.base64Image = `https://${bucketName}.s3.amazonaws.com/${imageKey}`;
            }
            return slide;
        });

        const currentDate = new Date().toISOString();

        const result = {
            metadata: {
                dateOfCreation: currentDate,
                numberOfSlides: slideObjects.length,
                slideTitle: slideTitle
            },
            data: slideObjects
        };

        // Save slides.json to S3
        // console.log(result)
        const slidesJsonKey = `slides/${md5Hash}/slides.json`;
        await s3Client.send(new PutObjectCommand({
            Bucket: bucketName,
            Key: slidesJsonKey,
            Body: JSON.stringify(result),
            ContentType: 'application/json'
        }));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving slides:', error);
        return NextResponse.json({ error: 'Failed to save slides' }, { status: 500 });
    }
}
