// app/api/videos/[filename]/route.ts
import { NextRequest } from 'next/server';
import { createReadStream, statSync } from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  const filename = params.filename;
  const videoPath = path.join(process.cwd(), 'temp', filename);

  try {
    const stat = statSync(videoPath);
    const fileSize = stat.size;
    const range = request.headers.get('range');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = createReadStream(videoPath, { start, end });
      
      const headers = new Headers({
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize.toString(),
        'Content-Type': 'video/mp4',
      });

      return new Response(file as any, {
        status: 206,
        headers,
      });
    } else {
      const file = createReadStream(videoPath);
      const headers = new Headers({
        'Content-Length': fileSize.toString(),
        'Content-Type': 'video/mp4',
      });

      return new Response(file as any, {
        status: 200,
        headers,
      });
    }
  } catch (error) {
    return new Response('Video not found', { status: 404 });
  }
}