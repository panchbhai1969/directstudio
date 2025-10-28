"use client";

import VideoEditor from "@/components/VideoEditor";
import React, {
  useState,
  useRef,
  MouseEvent,
  useCallback,
} from "react";

import { Suspense } from 'react';
import "@/app/globals.css";



// Main page component
export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      {typeof window !== 'undefined' && window.innerWidth < 768 ? (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="w-full max-w-4xl text-center mb-6 mx-auto">
            <video className="mx-auto rounded-xl" src="/loader.mp4" width={300} height={300} autoPlay loop muted playsInline style={{ pointerEvents: 'none' }} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2 mt-4">This website is optimized for larger screens</h2>
            <p className="text-gray-600">For the best experience, please use a desktop or tablet device.</p>
          </div>
        </div>
      ) : typeof window !== 'undefined' && !window.navigator.userAgent.includes('Chrome') ? (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-[#f9f9fa]">
          <div className="w-full max-w-4xl text-center mb-6 mx-auto">
            <img src="/loader1.gif" alt="Chrome" className="mx-auto rounded-xl" width={300} height={300} />
            <h2 className="text-2xl font-bold text-gray-800 mb-2 mt-4">Please use Chrome browser</h2>
            <p className="text-gray-600">For the best experience, please use Google Chrome for this application.</p>
          </div>
        </div>
      ) : (
        // <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <VideoEditor />
        // </div>
      )}
    </Suspense>
  );
}