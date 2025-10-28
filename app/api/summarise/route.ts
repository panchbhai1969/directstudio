import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({ baseURL: 'https://openrouter.ai/api/v1',apiKey: process.env.OPENROUTER_API_KEY });

// Function to format transcript into text for summarization
function formatTranscript(transcript: { text: string; start: number; end: number }[]) {
  return transcript.map(({ text }) => text).join(' ');
}

export const runtime = 'edge'; // Use Open Router

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json();
    if (!transcript || !Array.isArray(transcript)) {
      return NextResponse.json({ error: 'Invalid transcript data' }, { status: 400 });
    }

    const formattedText = formatTranscript(transcript);

    const response = await openai.chat.completions.create({
      model: 'openai/gpt-4o',
      messages: [
        { role: 'system', content: `You are an AI that summarizes video transcripts and suggests small video clip timestamps for reference.
Ensure the response is a valid JSON array where each item has:
- "header": A short title summarizing the segment.
- "content": A brief paragraph summarizing the segment.
- "clip_start_time": The starting timestamp of the clip in seconds.
- "clip_stop_time": The ending timestamp of the clip in secondss.
- "steps": An array of array, depecting each steps in a given header, it will have the same keys like header, content, clip_start_time, clip_stop_time.
Respond with only valid JSON. Do not include any extra text.` },
        { role: 'user', content: `Summarize this transcript and return the structured JSON:
${formattedText}` }
      ]
    });

    let summary;
    try {
      summary = JSON.parse(response.choices[0].message.content?.replace(/^```json\s*|\s*```$/g, '') || '');
      if (!Array.isArray(summary) || !summary.every(item => 'header' in item && 'content' in item && 'clip_start_time' in item && 'clip_stop_time' in item)) {
        throw new Error('Invalid response structure');
      }
    } catch (error) {
      console.log(response.choices[0].message.content)
      console.error('Error parsing OpenRouter response:', error);
      return NextResponse.json({ error: 'Invalid response from AI' }, { status: 500 });
    }

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Error summarizing transcript:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
