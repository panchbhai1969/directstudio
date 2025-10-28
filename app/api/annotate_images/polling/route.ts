import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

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

    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    const imageHash = await redis.get(`${jobId}_ref`);
    if (imageHash) {
      const cachedResult = await redis.get(imageHash as string);
      if (cachedResult) {
        return NextResponse.json({
          status: 'COMPLETED',
          jobId,
          result: cachedResult
        });
      }
    }

    // Get the API key from environment variables
    const apiKey = process.env.RUNPOD_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'RunPod API key is not configured' },
        { status: 500 }
      );
    }

    // Check the status of the job
    const response = await fetch(`https://api.runpod.ai/v2/hd8hw1hhyq8uwp/status/${jobId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    });

    // Parse the response
    const responseData = await response.json();

    // Check if the request was successful
    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to check job status', details: responseData },
        { status: response.status }
      );
    }

    console.log(responseData)

    const status = responseData.status;
    const result: any = {
      status,
      jobId
    };

    if (status === 'COMPLETED' && responseData.output) {
      result.result = responseData.output;
      
      if (imageHash) {
        await redis.set(imageHash as string, responseData.output);
      }
    }

    if (status === 'FAILED' && responseData.error) {
      result.error = responseData.error;
    }

    if (responseData.executionTime) {
      result.executionTime = responseData.executionTime;
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error checking job status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}