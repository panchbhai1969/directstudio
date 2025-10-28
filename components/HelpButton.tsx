"use client";

import React, { useState, useEffect, useRef } from "react";
import CalendlyDialog from "./CalendlyDialog";

interface HelpButtonProps {
    autoOpen?: boolean;
    className?: string;
}

export default function HelpButton({ autoOpen = false, className = "" }: HelpButtonProps) {
    const [showDialog, setShowDialog] = useState(false);
    const [timerActive, setTimerActive] = useState(false);
    const [hasBeenClosed, setHasBeenClosed] = useState(false);
    const [progress, setProgress] = useState(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        // Only start timer if autoOpen is true, dialog not shown, and user hasn't closed it before
        if (autoOpen && !showDialog && !hasBeenClosed) {
            setTimerActive(true);
            setProgress(0);

            // Update progress every 100ms
            let currentProgress = 0;
            progressIntervalRef.current = setInterval(() => {
                currentProgress += 1;
                setProgress(currentProgress);
                if (currentProgress >= 100 && progressIntervalRef.current) {
                    clearInterval(progressIntervalRef.current);
                }
            }, 100); // 100ms * 100 = 10 seconds

            // Auto-open after 10 seconds
            timerRef.current = setTimeout(() => {
                setShowDialog(true);
                setTimerActive(false);
                setProgress(0);
            }, 100);
        } else {
            // Cancel timer if autoOpen becomes false (e.g., video uploaded)
            setTimerActive(false);
            setProgress(0);
            if (timerRef.current) {
                clearTimeout(timerRef.current);
                timerRef.current = null;
            }
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
        };
    }, [autoOpen, showDialog, hasBeenClosed]);

    const handleClick = () => {
        setShowDialog(true);
        // Cancel any active timer
        setTimerActive(false);
        setProgress(0);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
    };

    const handleDialogChange = (open: boolean) => {
        setShowDialog(open);
        // If user closes the dialog, mark it as having been closed
        if (!open) {
            setHasBeenClosed(true);
        }
    };

    return (
        <>
            <button
                onClick={handleClick}
                className={`relative overflow-hidden bg-green-600 text-white text-sm font-semibold py-2 px-4 rounded-full shadow-lg hover:bg-green-700 transition-colors cursor-pointer ${className}`}
            >
                {/* Progress bar overlay */}
                {timerActive && (
                    <div 
                        className="absolute inset-0 bg-green-800 opacity-40 transition-transform duration-100 ease-linear"
                        style={{
                            transform: `translateX(-${100 - progress}%)`,
                        }}
                    />
                )}
                {/* Button text */}
                <span className="relative z-10">Need help?</span>
            </button>

            <CalendlyDialog 
                open={showDialog}
                onOpenChange={handleDialogChange}
            />
        </>
    );
}