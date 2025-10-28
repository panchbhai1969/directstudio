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
import LoginPage from "@/components/Login";



// Main page component
export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPage />
    </Suspense>
  );
}