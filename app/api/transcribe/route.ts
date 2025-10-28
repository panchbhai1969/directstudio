// app/api/transcribe/route.ts
import { NextResponse } from "next/server";
const { createClient } = require("@deepgram/sdk");

import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function POST(request: Request) {
  try {
    
    const supabase = await createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { audioUrl, hash } = await request.json();
    
    if (!audioUrl || !hash) {
      return NextResponse.json(
        { error: 'Missing audioUrl or hash in request body' },
        { status: 400 }
      );
    }

    const cachedResult = await redis.get(`transcribe:${hash}`);
    if (cachedResult) {
      return NextResponse.json(cachedResult);
    }

    const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

    const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
      { url: audioUrl },
      {
        model: "nova-2",
        smart_format: true,
        diarize: true,
        filler_words: true
      }
    );
    
    if (error) {
      console.error('Deepgram returned an error:', JSON.stringify(error, null, 2));
    }
    
    if (!result) {
      return NextResponse.json(
        { error: 'Transcription failed - no result from Deepgram', deepgramError: error },
        { status: 500 }
      );
    }

    await redis.set(`transcribe:${hash}`, JSON.stringify(result));
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('=== TRANSCRIPTION ERROR ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Full error object:', JSON.stringify(error, null, 2));
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}