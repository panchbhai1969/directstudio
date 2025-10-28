import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Make sure your API key is set in .env.local
});

export async function POST(req: Request) {
  try {
    // Parse the request body
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required.' },
        { status: 400 }
      );
    }
    
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
    });
    const imageUrl = response.data[0].url

    if (!imageUrl || typeof imageUrl !== 'string') {
      return NextResponse.json(
        { error: 'Valid image URL is required.' },
        { status: 400 }
      );
    }

    // Fetch the image from the URL
    const response_image = await fetch(imageUrl);

    if (!response_image.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch the image from the URL.' },
        { status: 500 }
      );
    }

    // Get the image data as a buffer
    const buffer = await response_image.arrayBuffer();

    // Generate a hash from the image content
    const hash = crypto.createHash('sha256').update(Buffer.from(buffer)).digest('hex');
    const imageName = `${hash}.png`; // Use .png or appropriate file extension

    // Define the path to save the image
    const imagePath = path.join(process.cwd(), 'public', 'images', imageName);

    // Ensure the images directory exists
    const imagesDir = path.join(process.cwd(), 'public', 'images');
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    // Write the image file
    fs.writeFileSync(imagePath, Buffer.from(buffer));
    console.log(hash)
    return NextResponse.json({ hash });
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image.' },
      { status: 500 }
    );
  }
}
