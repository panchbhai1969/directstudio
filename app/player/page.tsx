"use client";

import { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { useSearchParams } from "next/navigation";
import { Suspense } from 'react';

function VideoPlayer() {
  const searchParams = useSearchParams();
  const videoUrl = searchParams.get("videoUrl");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (videoUrl) setIsLoaded(true);
    console.log(`https://direct-studio-public.s3.us-east-1.amazonaws.com/hls/${videoUrl}_video/${videoUrl}_video.m3u8`)
  }, [videoUrl]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900">
      {videoUrl && isLoaded ? (
        <div className="w-full max-w-3xl rounded-lg overflow-hidden">
          <ReactPlayer
            url={`https://direct-studio-public.s3.us-east-1.amazonaws.com/hls/${videoUrl}_video/${videoUrl}_video.m3u8`}
            controls
            playing
            width="100%"
            height="100%"
            config={{
              file: {
                attributes: {
                  crossOrigin: "anonymous",
                },
              },
            }}
          />
        </div>
      ) : (
        <p className="text-white">Loading video...</p>
      )}
    </div>
  );
}

export default function VideoPlayerPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VideoPlayer />
    </Suspense>
  );
}
