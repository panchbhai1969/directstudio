import { NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";

export const config = {
  api: {
    bodyParser: false, // Disable Next.js body parser for file uploads
  },
};

// Helper to handle file uploads
async function saveUploadedFile(file: File): Promise<string> {
  const tempDir = os.tmpdir();
  const filePath = path.join(tempDir, uuidv4());
  const fileBuffer = Buffer.from(await file.arrayBuffer());
  await fs.promises.writeFile(filePath, fileBuffer);
  return filePath;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const videoFile = formData.get("video") as File | null;
    const srtFile = formData.get("subtitles") as File | null;

    if (!videoFile || !srtFile) {
      return NextResponse.json(
        { error: "Missing video or subtitles file." },
        { status: 400 }
      );
    }

    // Save uploaded files to temporary directory
    const videoPath = await saveUploadedFile(videoFile);
    const srtPath = await saveUploadedFile(srtFile);

    // Output file path
    const outputPath = path.join(os.tmpdir(), `${uuidv4()}.mp4`);

    // Burn subtitles into the video using fluent-ffmpeg
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .outputOptions("-vf", `subtitles=${srtPath}`)
        .output(outputPath)
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    // Read the output video
    const outputData = await fs.promises.readFile(outputPath);

    // Clean up temporary files
    await fs.promises.unlink(videoPath);
    await fs.promises.unlink(srtPath);
    await fs.promises.unlink(outputPath);

    // Return the processed video
    return new NextResponse(outputData, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": "attachment; filename=output.mp4",
      },
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { error: "Internal server error: " + String(error) },
      { status: 500 }
    );
  }
}
