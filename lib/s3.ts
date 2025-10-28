import { S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.CREDAWS_REGION!,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
});

export async function generateUploadUrls(userId: string, md5: string) {
  const timestamp = new Date().getTime();
  const videoKey = `users/${userId}/recordings/${timestamp}/recording.mp4`;
  const jsonKey = `users/${userId}/recordings/${timestamp}/metadata.json`;
  const cameraKey = `users/${userId}/recordings/${timestamp}/camera-recording.mp4`;
  const md5JSON = `cursor/${md5}.json`;
  
  const videoCommand = new PutObjectCommand({
    Bucket: process.env.CREDAWS_BUCKET_NAME,
    Key: videoKey,
    ContentType: 'video/mp4',
  });

  const cameraVideoCommand = new PutObjectCommand({
    Bucket: process.env.CREDAWS_BUCKET_NAME,
    Key: cameraKey,
    ContentType: 'video/mp4',
  });
  
  const jsonCommand = new PutObjectCommand({
    Bucket: process.env.CREDAWS_BUCKET_NAME,
    Key: jsonKey,
    ContentType: 'application/json',
  });

  const md5JsonCommand = new PutObjectCommand({
    Bucket: process.env.CREDAWS_BUCKET_NAME,
    Key: md5JSON,
    ContentType: 'application/json',
  });
  
  const [videoUploadURL, jsonUploadURL, cameraVideoUploadURL, md5JsonUploadURL ] = await Promise.all([
    getSignedUrl(s3Client, videoCommand, { expiresIn: 3600 }),
    getSignedUrl(s3Client, jsonCommand, { expiresIn: 3600 }),
    getSignedUrl(s3Client, cameraVideoCommand, { expiresIn: 3600 }),
    getSignedUrl(s3Client, md5JsonCommand, { expiresIn: 3600 }),
  ]);
  
  return {
    videoUploadURL,
    jsonUploadURL,
    cameraVideoUploadURL,
    md5JsonUploadURL,
    videoPublicURL: `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${videoKey}`,
    jsonPublicURL: `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${jsonKey}`,
    cameraVideoPublicURL: `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${cameraKey}`,
    md5JsonPublicURL: `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${md5JSON}`,
  };
}
