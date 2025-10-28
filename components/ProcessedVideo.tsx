// components/ProcessedVideo.tsx
'use client';

import React from 'react';

interface ProcessedVideoProps {
  url: string;
}

export function ProcessedVideo({ url }: ProcessedVideoProps) {
  return (
    <div className="rounded-lg overflow-hidden shadow-lg">
      <video
        controls
        className="w-full"
        src={url}
      >
        <source src={url} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}