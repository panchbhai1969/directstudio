import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});



// Cache structure to store temporary URLs
interface CachedUrl {
  url: string;
  expiresAt: number;
  s3Key: string;
  bucketName: string;
}

// In-memory cache for URLs
const urlCache = new Map<string, CachedUrl>();

/**
 * Generates a temporary S3 URL for the given key
 * @param s3Key The S3 object key
 * @param bucketName The S3 bucket name (defaults to environment variable)
 * @param expiresIn URL expiration time in seconds (default: 3600 = 1 hour)
 * @returns A signed URL for the S3 object
 */
export async function getTemporaryS3Url(
  s3Key: string,
  bucketName: string = process.env.CREDAWS_BUCKET_NAME!,
  expiresIn: number = 3600
): Promise<string> {
  const cacheKey = `${bucketName}:${s3Key}`;
  
  // Check if we have a valid cached URL
  const now = Date.now();
  const cached = urlCache.get(cacheKey);
  
  if (cached && cached.expiresAt > now) {
    console.log("Returned cached URL")
    return cached.url;
  }
  
  // Generate a new signed URL
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: s3Key,
  });
  s3Client.middlewareStack.remove('flexibleChecksumsMiddleware');
  const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
  
  // Cache the URL with its expiration time and original key information
  // We subtract 5 minutes (300000ms) from expiration as a safety buffer
  urlCache.set(cacheKey, {
    url: signedUrl,
    expiresAt: now + (expiresIn * 1000) - 300000,
    s3Key: s3Key,
    bucketName: bucketName
  });
  
  return signedUrl;
}

/**
 * Gets a temporary URL for an S3 object, checking if a valid URL already exists
 * @param s3Key The S3 object key
 * @param bucketName The S3 bucket name
 * @returns The existing URL if valid, or a new signed URL
 */
export function getExistingOrNewS3Url(
  s3Key: string,
  bucketName: string = process.env.CREDAWS_BUCKET_NAME!
): Promise<string> {
  // Check all cached URLs for this s3Key and bucketName
  const now = Date.now();
  
  for (const [_, cachedUrl] of urlCache.entries()) {
    if (
      cachedUrl.s3Key === s3Key && 
      cachedUrl.bucketName === bucketName && 
      cachedUrl.expiresAt > now
    ) {
      return Promise.resolve(cachedUrl.url);
    }
  }
  
  // No valid URL found, generate a new one
  return getTemporaryS3Url(s3Key, bucketName);
}

/**
 * Clears expired URLs from the cache
 */
export function cleanupUrlCache(): void {
  const now = Date.now();
  for (const [key, value] of urlCache.entries()) {
    if (value.expiresAt <= now) {
      urlCache.delete(key);
    }
  }
}

// Run cleanup every 10 minutes
if (typeof window === 'undefined') { // Only run on server
  setInterval(cleanupUrlCache, 600000);
}