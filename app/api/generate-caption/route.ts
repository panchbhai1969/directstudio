import { NextRequest, NextResponse } from 'next/server';
import { createReadStream } from 'fs';
import { join } from 'path';
import { promises as fs } from 'fs';
import { OpenAI } from 'openai';
import { createClient } from '@/lib/supabase/server';
import { redis } from '@/lib/redis';
import { hashCaption, CAPTION_CACHE_TTL } from '@/lib/cache/captionCache';

export const config = {
    api: {
        bodyParser: false,
    },
};

const selectedModel = "openai/gpt-4o"

const pricing = {
    "google/gemma-3-27b-it": {
        "prompt_tokens": 2.5 / 1000000,
        "completion_tokens": 10 / 1000000
    },
    "openai/gpt-4o": {
        "prompt_tokens": 5 / 1000000,
        "completion_tokens": 10 / 1000000
    },
    "openai/gpt-3.5-turbo-0613": {
        "prompt_tokens": 1 / 1000000,
        "completion_tokens": 2 / 1000000
    }
}

const openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
});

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
        
        const { image, contextText } = await req.json();

        // Generate cache key from image and context
        const cacheKey = `caption:${hashCaption(image, contextText)}`;
        
        // Check cache first
        const cachedCaption = await redis.get<string>(cacheKey);
        
        if (cachedCaption && typeof cachedCaption === 'string') {
            return NextResponse.json({ success: true, caption: cachedCaption });
        }

        // Process the image file directly
        const completion = await openai.chat.completions.create({
            model: "gpt-5",
            messages: [{
                role: "user",
                content: [
                    { type: "text", text: "give a small caption of rthis screenshpt, this is for a tutorial. Notice the position of the cursor and the red box if available. Context: " + contextText },
                    {
                        type: "image_url",
                        image_url: {
                            url: `${image}`,
                        },
                    },
                ],
            }],
        });
        let caption = completion.choices[0].message.content?.trim();
        if (caption && caption.startsWith('"') && caption.endsWith('"')) {
            caption = caption.slice(1, -1);
        }

        if (!caption) {
            return NextResponse.json(
                { error: 'Failed to generate caption.' },
                { status: 500 }
            );
        }
        
        // Store caption in cache with 30-day TTL
        await redis.set(cacheKey, caption, { ex: CAPTION_CACHE_TTL });
        
        // ... rest of your processing logic
        return NextResponse.json({ success: true, caption: caption });
    } catch (error) {
        console.error('Error generating caption:', error);
        return NextResponse.json({ error: 'Failed to process image' }, { status: 500 });
    }
}
