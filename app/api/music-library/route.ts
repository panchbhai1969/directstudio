import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { redis } from "@/lib/redis";

const S3_BUCKET = process.env.CREDAWS_PUBLIC_BUCKET_NAME!;
const REGION = process.env.CREDAWS_REGION!;
const MUSIC_FOLDER = "music-library/Happy/"; // Public folder in S3
const CACHE_KEY = "music-library-catalog";
const CACHE_TTL = 86400; // 1 day in seconds

const s3Client = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});

interface MusicTrack {
  id: string;
  title: string;
  filename: string;
  url: string;
  size?: number;
  lastModified?: string;
}

function formatTitle(filename: string): string {
  // Remove file extension and clean up filename for display
  return filename
    .replace(/\.(mp3|wav|m4a|ogg)$/i, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export async function GET(req: NextRequest) {
  try {
    // Check Redis cache first
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      console.log("Returning music library from cache");
      return NextResponse.json({ 
        tracks: cached as MusicTrack[],
        source: "cache" 
      });
    }

    // If not cached, fetch from S3
    console.log("Fetching music library from S3");
    const command = new ListObjectsV2Command({
      Bucket: S3_BUCKET,
      Prefix: MUSIC_FOLDER,
      MaxKeys: 1000, // Adjust based on your needs
    });

    const response = await s3Client.send(command);
    
    if (!response.Contents) {
      return NextResponse.json({ 
        tracks: [],
        source: "s3",
        message: "No music files found" 
      });
    }

    // Filter and format music files
    const tracks: MusicTrack[] = response.Contents
      .filter(object => {
        const key = object.Key || "";
        // Only include audio files, exclude the folder itself
        return key !== MUSIC_FOLDER && 
               /\.(mp3|wav|m4a|ogg)$/i.test(key);
      })
      .map(object => {
        const key = object.Key || "";
        const filename = key.replace(MUSIC_FOLDER, "");
        
        return {
          id: object.ETag?.replace(/"/g, "") || filename,
          title: formatTitle(filename),
          filename: filename,
          url: `https://${S3_BUCKET}.s3.${REGION}.amazonaws.com/${key}`,
          size: object.Size,
          lastModified: object.LastModified?.toISOString(),
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title)); // Sort alphabetically

    // Cache the results in Redis
    await redis.set(CACHE_KEY, tracks, {
      ex: CACHE_TTL,
    });

    return NextResponse.json({ 
      tracks,
      source: "s3",
      cachedUntil: new Date(Date.now() + CACHE_TTL * 1000).toISOString()
    });

  } catch (error) {
    console.error("Error fetching music library:", error);
    return NextResponse.json(
      { error: "Failed to fetch music library" },
      { status: 500 }
    );
  }
}

// Optional: Add endpoint to clear cache
export async function DELETE(req: NextRequest) {
  try {
    await redis.del(CACHE_KEY);
    return NextResponse.json({ 
      message: "Music library cache cleared successfully" 
    });
  } catch (error) {
    console.error("Error clearing cache:", error);
    return NextResponse.json(
      { error: "Failed to clear cache" },
      { status: 500 }
    );
  }
}