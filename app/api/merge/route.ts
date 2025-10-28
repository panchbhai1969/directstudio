import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { writeFile } from "fs/promises";

const execPromise = promisify(exec);
const UPLOAD_DIR = "tmp";

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        let files = formData.getAll("files") as File[];
        let originalFiles = formData.getAll("originalFiles") as File[];

        if (!files || files.length === 0) {
            return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
        }

        // Ensure upload directory exists
        if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }

        const fileListPath = path.join(UPLOAD_DIR, "filelist.txt");
        let fileListContent = "";

        // Save uploaded files
        const filePaths = await Promise.all(
            files.map(async (file, index) => {
                const filePath = path.join(UPLOAD_DIR, `video${index}.webm`);
                const fileBuffer = await file.arrayBuffer();
                await writeFile(filePath, Buffer.from(fileBuffer));
                await new Promise((resolve) => {
                    const interval = setInterval(() => {
                        if (fs.existsSync(filePath)) {
                            clearInterval(interval);
                            resolve(true);
                        }
                    }, 100);
                });
                return filePath;
            })
        );
        
        filePaths.forEach((filePath, index) => {
            fileListContent += `file 'video${index}.webm'\n`;
        });

        originalFiles.map(async (file, index) => {
            const filePath = path.join(UPLOAD_DIR, `originalfile.mp4`);
            const fileBuffer = await file.arrayBuffer();
            await writeFile(filePath, Buffer.from(fileBuffer));
            await new Promise((resolve) => {
                const interval = setInterval(() => {
                    if (fs.existsSync(filePath)) {
                        clearInterval(interval);
                        resolve(true);
                    }
                }, 100);
            });
        })

        // Write file list
        fs.writeFileSync(fileListPath, fileListContent);

        // Output MP4 file
        const outputFile = path.join(UPLOAD_DIR, "output.mp4");

        // Run FFmpeg to concatenate files
        const originalAudioFile = path.join(UPLOAD_DIR, "originalfile.mp4");
        const audioFile = path.join(UPLOAD_DIR, "audio.m4a");


        
        // Extract audio from the original file
        await execPromise(`ffmpeg -y -i ${originalAudioFile} -q:a 0 -map a ${audioFile}`);

        await new Promise((resolve) => {
            const interval = setInterval(() => {
                if (fs.existsSync(audioFile)) {
                    clearInterval(interval);
                    resolve(true);
                }
            }, 100);
        });
        
        // Concatenate video files and add extracted audio
        const ffmpegCommand = `ffmpeg -y -f concat -safe 0 -i ${fileListPath} -i ${audioFile} -c:v h264_videotoolbox -crf 18 -preset slow -c:a aac -b:a 320k -map 0:v:0 -map 1:a:0 -shortest ${outputFile}`;
        await execPromise(ffmpegCommand);

        await new Promise((resolve) => {
            const interval = setInterval(() => {
                if (fs.existsSync(outputFile)) {
                    clearInterval(interval);
                    resolve(true);
                }
            }, 100);
        });

        // Read the file and send as response
        const fileBuffer = fs.readFileSync(outputFile);

        // Cleanup
        // filePaths.forEach((file) => fs.unlinkSync(file));
        // fs.unlinkSync(fileListPath);
        // fs.unlinkSync(outputFile);

        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Disposition": 'attachment; filename="mergedwithaudio.mp4"',
                "Content-Type": "video/mp4",
            },
        });

    } catch (error) {
        console.error("Error processing files:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
