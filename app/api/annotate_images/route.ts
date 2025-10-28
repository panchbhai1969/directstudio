import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { redis } from '@/lib/redis';
import { hashImages } from '@/lib/cache/annotationCache';
export async function POST(req: NextRequest) {
  try {
    
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = user.id;

    const body = await req.json();
    const { image, seconds } = body;
    const images = Array.isArray(image) ? image : [image];

    if (!images.length) {
      return NextResponse.json(
        { error: 'Image is required' },
        { status: 400 }
      );
    }

    const imageHash = hashImages(images);
    const cachedResult = await redis.get(imageHash);
    
    if (cachedResult) {
      const newJobId = uuidv4();
      await redis.set(`${newJobId}_ref`, imageHash);
      return NextResponse.json({ 
        jobId: newJobId,
        status: 'IN_QUEUE'
      });
    }

    // Prepare the data for the RunPod API
    const data = {
      "input": {
        "image": images, // Base64 encoded image
        "seconds": seconds || 0,
        "batch_size": images.length > 10 ? 10 : images.length
      }
    };

    // Get the API key from environment variables
    const apiKey = process.env.RUNPOD_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'RunPod API key is not configured' },
        { status: 500 }
      );
    }

    // Make the request to RunPod API using async endpoint
    const response = await fetch('https://api.runpod.ai/v2/hd8hw1hhyq8uwp/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RUNPOD_API_KEY}`
      },
      body: JSON.stringify(data)
    });

    const responseData = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to process image', details: responseData },
        { status: response.status }
      );
    }

    const jobId = responseData.id;
    await redis.set(`${jobId}_ref`, imageHash);

    return NextResponse.json({ 
      jobId,
      status: responseData.status || 'IN_QUEUE'
    });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
