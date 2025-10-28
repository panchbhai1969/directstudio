"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

interface DrawerCompProps {
  loadingState?: string;
  progress?: number; // 0 - 100
}

export default function DrawerComp({
  loadingState = "loading",
  progress = 0,
}: DrawerCompProps) {

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-lg w-96">
        <Loader2 className="h-12 w-12 animate-spin text-black" />
        <p className="mt-4 text-lg font-semibold text-black">{loadingState}</p>

        {/* Progress Bar */}
        {/* <div className="w-full mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div> */}

        {/* Progress Percentage */}
        {/* <p className="mt-2 text-sm text-gray-600">{progress}% completed</p> */}
      </div>
    </div>
  );
}
