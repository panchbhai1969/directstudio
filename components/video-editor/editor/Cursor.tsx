import React, { useState } from "react";
import { CursorArrowRippleIcon } from "@heroicons/react/20/solid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CursorEvent } from "@/types/videoSegemnts";
import DownloadApp from "@/components/DownloadApp";
import { Loader2, Target } from "lucide-react";

interface CursorProps {
    currentNavOption: string;
    cursorEvenData: CursorEvent[] | null;
    handleCursorFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    showAnnotation: boolean;
    setShowAnnotation: (show: boolean) => void;
    showCursor: boolean;
    setShowCursor: (show: boolean) => void;
    processAllAnnotations: () => void;
    isAnnotating: boolean;
    annotationProgress: number;
    annotationStatus: string;
    currentBatchInfo: { current: number; total: number; batchSize: number };
    currentTime: number;
    setCurrentTime: (time: number) => void;
    currentTimeReferrence: React.RefObject<number>;
    WebGLCanvasRef: React.RefObject<any>;
    cursorAnnotationIndex: number;
    classNames: (...classes: string[]) => string;
    handleAnnotationClick: (index: number) => Promise<void>;
}

export default function Cursor(props: CursorProps) {
    const {
        currentNavOption,
        cursorEvenData,
        handleCursorFileChange,
        showAnnotation,
        setShowAnnotation,
        showCursor,
        setShowCursor,
        processAllAnnotations,
        isAnnotating,
        annotationProgress,
        annotationStatus,
        currentBatchInfo,
        currentTime,
        setCurrentTime,
        currentTimeReferrence,
        WebGLCanvasRef,
        cursorAnnotationIndex,
        classNames,
        handleAnnotationClick
    } = props;
    
    const [loadingIndex, setLoadingIndex] = useState<number | null>(null);
    
    const handleFetchAnnotation = async (index: number) => {
        setLoadingIndex(index);
        try {
            await handleAnnotationClick(index);
        } finally {
            setLoadingIndex(null);
        }
    };
    
    return (
        <span className={currentNavOption === "cursor" ? "visible" : "hidden"}>
            <h1 className="h-text-lg font-bold mb-4">
                <CursorArrowRippleIcon className="w-6 h-6" /> Cursor Tracking
            </h1>
            {!cursorEvenData ? (
                <div className="">
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleCursorFileChange}
                        className="mb-4 w-100 border rounded p-2"
                    />
                    <div>
                        ⚠️ No Cursor Data Loaded
                        <DownloadApp />
                    </div>
                </div>
            ) : (
                <div> ✅ Cursor Data Loaded </div>
            )}

        {cursorEvenData && (
            <>
                <div className="p-4 flex items-center justify-between">
                    <span className="text-sm font-medium">Show Cursor</span>
                    <input
                        type="checkbox"
                        checked={showCursor}
                        onChange={(e) => setShowCursor(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                        aria-label="Toggle cursor visibility"
                    />
                </div>
                <div className="p-4 flex items-center justify-between">
                    <span className="text-sm font-medium">Show Annotations</span>
                    <input
                        type="checkbox"
                        checked={showAnnotation}
                        onChange={(e) => setShowAnnotation(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                        aria-label="Toggle annotations"
                    />
                </div>
            </>
        )}

        {cursorEvenData && (
            <div className="p-4">
                <Button
                    onClick={() => processAllAnnotations()}
                    variant="default"
                    className="w-full mb-4"
                    disabled={isAnnotating}
                >
                    {isAnnotating ? "Annotating..." : "Generate Click Highlights"}
                </Button>

                {isAnnotating && (
                    <div className="w-full mt-2 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Processing Progress</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {annotationProgress}%
                            </span>
                        </div>
                        
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                            <div
                                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${annotationProgress || 0}%` }}
                            ></div>
                        </div>
                        
                        {annotationStatus && (
                            <div className="text-xs text-gray-600 dark:text-gray-400 animate-pulse">
                                {annotationStatus}
                            </div>
                        )}
                        
                        {currentBatchInfo.total > 0 && (
                            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                <span>Batch {currentBatchInfo.current}/{currentBatchInfo.total}</span>
                                <span>Size: {currentBatchInfo.batchSize} images</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )}

        {cursorEvenData &&
            (<div className="overflow-y-auto px-4">
                <ul role="list" className="space-y-6 mt-4">
                    {cursorEvenData.filter(w => w.clickType === 'leftDown').map((w, activityItemIdx) => (

                        <li
                            key={activityItemIdx}
                            className="relative flex gap-x-4">
                            <div
                                className={classNames(
                                    activityItemIdx === cursorEvenData.length - 1 ? 'h-6' : '-bottom-6',
                                    'absolute left-0 top-0 flex w-6 justify-center',
                                )}
                            >
                                <div className="w-px bg-gray-200 dark:bg-gray-700" />
                            </div>
                            <div className="relative flex size-6 flex-none items-center justify-center bg-white dark:bg-gray-900">
                                <div className="size-1.5 rounded-full bg-gray-100 dark:bg-gray-800 ring-1 ring-gray-300 dark:ring-gray-600" />
                            </div>
                            <div className="mt-6 flex gap-x-3">

                                <div
                                    onClick={() => {
                                        setCurrentTime(w.timestamp)
                                        currentTimeReferrence.current = w.timestamp;
                                        WebGLCanvasRef.current?.renderOnce()
                                    }}
                                    className={`overflow-hidden rounded-lg px-3 py-1.5 outline outline-1 -outline-offset-1 outline-gray-300 dark:outline-gray-600 focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600 ${w.timestamp < currentTime ? "bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 dark:border-green-400" : ""}`}>

                                    <div className="flex justify-between items-center">
                                        <span>Click #{activityItemIdx}</span>
                                        {w.rectanglePosition && (
                                            <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded">
                                                Box available
                                            </span>
                                        )}
                                    </div>
                                   
                                    <div className="flex items-center mt-1">
                                        <small className="text-gray-700 dark:text-gray-300">⏳ {w.timestamp.toFixed(2)}s</small>
                                    </div>
                                </div>

                                <div hidden className="flex justify-between items-center">
                                    {cursorAnnotationIndex != activityItemIdx ? (
                                        <div></div>
                                    ) : (
                                        <div>
                                            <div className="flex items-center justify-center">
                                                <div className="flex items-center space-x-2">
                                                    <Skeleton className="h-4 w-[250px]" />
                                                    <Skeleton className="h-4 w-[200px]" />
                                                </div>
                                                <span className="ml-2 text-sm text-gray-500">Processing...</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </li>

                    ))}
                </ul>
            </div>
            )}
        </span>
    );
}