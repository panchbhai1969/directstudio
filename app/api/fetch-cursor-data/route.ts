import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION!,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.CREDAWS_BUCKET_NAME!;
const PREFIX = "cursor/"; // Path prefix in S3

export async function GET(req: NextRequest) {
  try {
    // Extract hash from query parameters
    const { searchParams } = new URL(req.url);
    const hash = searchParams.get("hash");

    if (!hash) {
      return NextResponse.json({ error: "Missing hash parameter" }, { status: 400 });
    }

    const key = `${PREFIX}${hash}.json`; // Full S3 path

    try {
      // Attempt to get the file from S3
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      // Generate a signed URL (valid for 60 seconds)
      const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });

      return NextResponse.json({ url: signedUrl });
    } catch (error: any) {
      if (error.name === "NoSuchKey") {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
      throw error;
    }
  } catch (error) {
    console.error("Error fetching file from S3:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
