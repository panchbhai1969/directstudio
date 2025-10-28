import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { S3Client, PutObjectCommand, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getTemporaryS3Url } from '@/lib/s3-temporary-links';

// Initialize S3 client
const s3Client = new S3Client({
    region: process.env.CREDAWS_REGION || 'us-east-1',
});

export async function POST(req: NextRequest) {
    try {
        // Get the authenticated session
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const sessionId = user.id;

        // Parse the request body
        const { movieSegments, movieID } = await req.json();

        // console.log(base64MovieSegments)    

        

        if (!movieSegments || !movieID || !sessionId) {
            console.log(movieSegments, movieID, sessionId)
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }

        // Create directory structure if it doesn't exist
        const baseDir = path.join('users', sessionId, 'movies', movieID);
        const mediaDir = path.join(baseDir, 'media');

        // Check if AWS S3 bucket is configured
        if (!process.env.CREDAWS_BUCKET_NAME) {
            return NextResponse.json({
                success: false,
                error: 'AWS S3 bucket not configured'
            }, { status: 500 });
        }

        // Process media files in movie segments


        // Upload segments.json to S3 as well
        const segmentsJsonBuffer = Buffer.from(JSON.stringify(movieSegments, null, 2));
        const s3SegmentsKey = `${baseDir}/segments.json`;

        console.log(s3SegmentsKey)

        const upload = new Upload({
            client: s3Client,
            params: {
                Bucket: process.env.CREDAWS_BUCKET_NAME,
                Key: s3SegmentsKey,
                Body: segmentsJsonBuffer,
                ContentType: 'application/json',
            }
        });

        await upload.done();


        return NextResponse.json({
            success: true,
            message: 'Movie segments saved successfully',
            movieID,
            movieSegments: movieSegments
        });

    } catch (error) {
        console.error('Error saving movie segments:', error);
        return NextResponse.json({
            success: false,
            error: `Failed to save movie segments: ${error instanceof Error ? error.message : 'Unknown error'}`
        }, { status: 500 });
    }
}

/**
 * Uploads a base64 encoded media file to S3 and returns the MD5 hash filename and S3 URL
 */
async function uploadBase64MediaToS3(base64Data: string, type: string, sessionId: string, movieID: string, mediaDir: string): Promise<{ mediaHash: string, s3Url: string, s3Key: string }> {
    // console.log(base64Data)
    // Convert base64 string directly to buffer
    const buffer = Buffer.from(base64Data, 'base64');

    // Generate MD5 hash for the file name
    const md5Hash = crypto.createHash('md5').update(buffer).digest('hex');

    // Determine file extension based on segment type
    let extension = '';
    if (type === 'image') {
        extension = '.jpeg';
    } else if (type === 'video') {
        extension = '.mp4';
    } else {
        extension = '.bin';
    }

    // Create the filename with hash and extension
    const filename = `${md5Hash}${extension}`;

    // Define S3 key (path in the bucket)
    const s3Key = `${mediaDir}/${filename}`;
    //   console.log(s3Key)
    // Ensure AWS S3 bucket is defined
    if (!process.env.CREDAWS_BUCKET_NAME) {
        throw new Error('AWS S3 bucket not configured');
    }

    // Upload to S3 using the multipart Upload utility
    // Check if the file already exists in S3
    try {
        const headCommand = new HeadObjectCommand({
            Bucket: process.env.CREDAWS_BUCKET_NAME,
            Key: s3Key
        });
        await s3Client.send(headCommand);
        // File exists, skip upload
        console.log(`File ${s3Key} already exists in S3, skipping upload`);
    } catch (error) {
        // File doesn't exist, proceed with upload
        const upload = new Upload({
            client: s3Client,
            params: {
                Bucket: process.env.CREDAWS_BUCKET_NAME,
                Key: s3Key,
                Body: buffer,
                ContentType: type === 'image' ? 'image/jpeg' : type === 'video' ? 'video/mp4' : 'application/octet-stream',
            }
        });
        await upload.done();
    }



    // Generate S3 URL
    const s3Url = `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION || 'us-east-1'}.amazonaws.com/${s3Key}`;

    // Also save locally for backward compatibility  
    return { mediaHash: filename, s3Url, s3Key };
}

// GET handler to retrieve movie segments with signed URLs
export async function GET(request: Request) {
    try {
        // Get query parameters from the URL
        const url = new URL(request.url);
        const userId = url.searchParams.get('userId');
        const movieId = url.searchParams.get('movieId');

        // Validate required parameters
        if (!userId || !movieId) {
            return Response.json({
                success: false,
                error: 'Missing required parameters: userId and movieId are required'
            }, { status: 400 });
        }

        // Construct the path to the JSON file in S3
        const jsonKey = `users/${userId}/movies/${movieId}/segments.json`;

        // Ensure AWS S3 bucket is defined
        if (!process.env.CREDAWS_BUCKET_NAME) {
            throw new Error('AWS S3 bucket not configured');
        }

        console.log(jsonKey)

        // Check if the file exists in S3
        try {
            const command = new GetObjectCommand({
                Bucket: process.env.CREDAWS_BUCKET_NAME,
                Key: jsonKey,
            });

            // Get the file content
            const response = await s3Client.send(command);

            // AWS SDK v3 returns a readable stream in response.Body
            if (!response.Body) {
                throw new Error('Empty response body');
            }

            // Convert stream to string
            let movieSegmentsData = '';
            const stream = response.Body as any;

            // Use the stream API to read the data
            for await (const chunk of stream) {
                movieSegmentsData += chunk.toString();
            }

            const dataToSend = JSON.parse(movieSegmentsData);
            const movieSegments = dataToSend.data;
            const metadata = dataToSend.metadata;

            // Process the movie segments to replace S3 URLs with temporary signed URLs
            for (let i = 0; i < movieSegments.length; i++) {
                let segment = movieSegments[i];

                // Check if the segment has a src that's an S3 URL

                try {
                    // Extract the S3 key from the URL
                    const s3Key = `users/${userId}/movies/${movieId}/media/${segment.md5HashValue}.mp4`;
                    
                    // Generate a temporary signed URL for the S3 object
                    const temporaryUrl = await getTemporaryS3Url(s3Key, process.env.CREDAWS_BUCKET_NAME!, 300);
                    console.log(228,temporaryUrl)
                    // Update the segment with the temporary URL
                    segment = {
                        ...segment,
                        src: temporaryUrl
                    };

                    console.log(movieSegments)

                    // Check if the segment has an originalImageSrc that's an S3 URL
                    if (segment.originalImageMD5Hash) {
                        try {
                            // Extract the S3 key from the URL
                            const s3Key = `users/${userId}/movies/${movieId}/media/${segment.originalImageMD5Hash}.png`;
                            // Generate a temporary signed URL for the S3 object
                            const temporaryUrl = await getTemporaryS3Url(s3Key, process.env.CREDAWS_BUCKET_NAME!, 300);

                            // Update the segment with the temporary URL
                            segment = {
                                ...segment,
                                originalImageSrc: temporaryUrl
                            };

                            console.log(`Generated temporary URL for image in segment ${i}`);
                        } catch (error) {
                            console.error(`Error generating temporary URL for image in segment ${i}:`, error);
                            // Keep the original URL if there's an error
                        }
                    }

                    // Check if the segment has audio tracks that are S3 URLs
                    if (segment.audioTracks && Array.isArray(segment.audioTracks)) {
                        for (let j = 0; j < segment.audioTracks.length; j++) {
                            const audioTrack = segment.audioTracks[j];
                            if (audioTrack.md5HashValue) {
                                try {
                                    // Extract the S3 key from the URL
                                    const s3Key = `users/${userId}/movies/${movieId}/media/${audioTrack.md5HashValue}.mp3`;
                                    // Generate a temporary signed URL for the S3 object
                                    const temporaryUrl = await getTemporaryS3Url(s3Key, process.env.CREDAWS_BUCKET_NAME!, 300);

                                    // Update the audio track with the temporary URL
                                    segment.audioTracks[j] = {
                                        ...audioTrack,
                                        src: temporaryUrl
                                    };

                                    console.log(`Generated temporary URL for audio track ${j} in segment ${i}`);
                                } catch (error) {
                                    console.error(`Error generating temporary URL for audio track ${j} in segment ${i}:`, error);
                                    // Keep the original URL if there's an error
                                }
                            }
                        }
                    }

                //    segment = {
                //         ...segment,
                //         originalImageSrc: temporaryUrl
                //     };

                    

                    console.log(`Generated temporary URL for segment ${i}`);
                } catch (error) {
                    console.error(`Error generating temporary URL for segment ${i}:`, error);
                    // Keep the original URL if there's an error
                }
                movieSegments[i] = segment;
            }

            dataToSend.data = movieSegments;
            // Return the movie segments
            return Response.json({
                success: true,
                data: dataToSend
            });
        } catch (error) {
            // File doesn't exist or there was an error
            return Response.json({
                success: false,
                error: `Movie segments not found: ${error instanceof Error ? error.message : 'Unknown error'}`
            }, { status: 404 });
        }

    } catch (error) {
        console.error('Error fetching movie segments:', error);
        return Response.json({
            success: false,
            error: `Failed to fetch movie segments: ${error instanceof Error ? error.message : 'Unknown error'}`
        }, { status: 500 });
    }
}