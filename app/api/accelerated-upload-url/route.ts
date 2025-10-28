import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

const BUCKET_NAME = "cutstudio";
const REGION = "us-east-1"; // Change this if needed

// ✅ Enable S3 Transfer Acceleration
const s3 = new S3Client({
  region: REGION,
  endpoint: "https://s3-accelerate.amazonaws.com", // 🔥 Uses accelerated uploads
  forcePathStyle: false,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});

export async function GET() {
  try {
    const key = `uploads/${uuidv4()}_video.mp4`;

    // Generate a pre-signed PUT URL for direct file upload
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: "video/mp4",
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return NextResponse.json({
      uploadUrl, // This URL is now using S3 Transfer Acceleration
      videoKey: key,
    });
  } catch (error) {
    console.error("Error generating upload URL:", error);
    return NextResponse.json({ error: "Failed to generate upload URL" }, { status: 500 });
  }
}
