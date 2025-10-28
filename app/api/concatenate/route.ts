import { NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";

export const config = {
  api: {
    bodyParser: false, // Disable body parser for file uploads
  },
};

// Helper to save uploaded files to disk
async function saveUploadedFile(file: File): Promise<string> {
  const tempDir = os.tmpdir();
  const filePath = path.join(tempDir, uuidv4());
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.promises.writeFile(filePath, buffer);
  return filePath;
}

// Helper to concatenate videos using ffmpeg
async function concatenateVideos(inputPaths: string[], outputPath: string) {
  return new Promise<void>((resolve, reject) => {
    const command = ffmpeg();
    inputPaths.forEach((file) => {
      command.input(file);
    });

    command
      .on("end", () => resolve())
      .on("error", (err) => reject(err))
      .mergeToFile(outputPath, os.tmpdir());
  });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("videos") as File[];
    console.log(files)
    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "Please upload at least two video files for concatenation." },
        { status: 400 }
      );
    }

    // Save all uploaded files to temporary paths
    const inputPaths = await Promise.all(files.map(saveUploadedFile));

    // Output file path
    const outputPath = path.join(os.tmpdir(), `${uuidv4()}.mp4`);

    // Concatenate videos
    await concatenateVideos(inputPaths, outputPath);

    // Read the concatenated video file
    const outputData = await fs.promises.readFile(outputPath);

    // Clean up temporary files
    await Promise.all(inputPaths.map((file) => fs.promises.unlink(file)));
    await fs.promises.unlink(outputPath);

    // Return the concatenated video to the client
    return new NextResponse(outputData, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": "attachment; filename=concatenated_video.mp4",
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
