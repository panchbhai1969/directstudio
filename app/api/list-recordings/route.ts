import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getTemporaryS3Url } from "@/lib/s3-temporary-links";

const S3_BUCKET = process.env.CREDAWS_BUCKET_NAME!;
const REGION = process.env.CREDAWS_REGION!;

const s3Client = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  const prefix = `users/${userId}/movies/`;
  
  const command = new ListObjectsV2Command({
    Bucket: S3_BUCKET,
    Prefix: prefix,
    Delimiter: "/",
  });

  try {
    const response = await s3Client.send(command);
    // console.log(response)
    const signedJsonUrls = response.CommonPrefixes ? await Promise.all(
      response.CommonPrefixes.map(async (folder) => {
        const JsonLocation = folder.Prefix + "segments.json";
        return await getTemporaryS3Url(JsonLocation, S3_BUCKET, 60 * 2);
      })
    ) : [];
    // console.log(signedJsonUrls)
    const folders = response.CommonPrefixes?.map((folder) => folder.Prefix?.split("/")[3]) || [];
    return NextResponse.json({ folders, signedJsonUrls }, { status: 200 });
  } catch (error) {
    console.error("Error fetching folders:", error);
    return NextResponse.json({ error: "Failed to fetch recordings" }, { status: 500 });
  }
}
