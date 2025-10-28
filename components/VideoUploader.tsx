// components/VideoUploader.tsx
'use client';

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface VideoUploaderProps {
  onProcessed: (videoUrl: string) => void;
  onProcessingStart: () => void;
}

export function VideoUploader({ onProcessed, onProcessingStart }: VideoUploaderProps) {
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    onProcessingStart();
    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await fetch('/api/process-video', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Video processing failed');
      }

      const result = await response.json();
      onProcessed(result.videoUrl);
    } catch (error) {
      console.error('Error processing video:', error);
      alert('Failed to process video');
    }
  }, [onProcessed, onProcessingStart]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': []
    },
    maxFiles: 1
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
        transition-colors duration-200 ease-in-out
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
    >
      <input {...getInputProps()} />
      {isDragActive ? (
        <p className="text-blue-500">Drop the video here...</p>
      ) : (
        <div>
          <p className="text-gray-600">Drag and drop a video file here, or click to select</p>
          <p className="text-sm text-gray-500 mt-2">Supported formats: MP4, WebM, MOV</p>
        </div>
      )}
    </div>
  );
}
