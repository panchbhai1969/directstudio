"use client";

import VideoEditor from "@/components/VideoEditor";
import React, {
  useState,
  useRef,
  useEffect,
  MouseEvent,
  useCallback,
} from "react";

import { Suspense } from 'react';
import "../globals.css";
import MacLogin from "@/components/MacLogin";



// Main page component
export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MacLogin/>
    </Suspense>
  );
}