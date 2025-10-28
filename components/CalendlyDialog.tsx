"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import Script from 'next/script';
import { Loader2 } from "lucide-react";

interface CalendlyDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    calendlyUrl?: string;
    title?: string;
    description?: string;
}

declare global {
    interface Window {
        Calendly: any;
    }
}

export default function CalendlyDialog({
    open,
    onOpenChange,
    calendlyUrl = "https://calendly.com/anandp-paperfold/30min",
    title = "Schedule a Demo",
    description = "Book a time that works for you to learn more about our platform"
}: CalendlyDialogProps) {
    const scriptLoadedRef = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!open) {
            setIsLoading(true);
            return;
        }

        setIsLoading(true);

        // Small delay to ensure dialog is fully rendered
        const timer = setTimeout(() => {
            if (!containerRef.current) return;

            // Clear any existing content first
            containerRef.current.innerHTML = '';

            // Check if Calendly script needs to be loaded
            if (!scriptLoadedRef.current) {
                const script = document.createElement('script');
                script.src = 'https://assets.calendly.com/assets/external/widget.js';
                script.async = true;
                script.onload = () => {
                    scriptLoadedRef.current = true;
                    // Initialize after script loads
                    if (window.Calendly && containerRef.current) {
                        containerRef.current.innerHTML = ''; // Clear again just in case
                        window.Calendly.initInlineWidget({
                            url: calendlyUrl,
                            parentElement: containerRef.current,
                        });
                        // Hide loader after a brief delay to ensure widget is visible
                        setTimeout(() => setIsLoading(false), 500);
                    }
                };
                script.onerror = () => {
                    console.error('Failed to load Calendly script');
                    setIsLoading(false);
                };
                document.body.appendChild(script);
            } else if (window.Calendly && containerRef.current) {
                // Script already loaded, just reinitialize
                window.Calendly.initInlineWidget({
                    url: calendlyUrl,
                    parentElement: containerRef.current,
                });
                // Hide loader after a brief delay to ensure widget is visible
                setTimeout(() => setIsLoading(false), 500);
            }
        }, 200); // Increased delay to ensure dialog is fully mounted

        return () => {
            clearTimeout(timer);
        };
    }, [open, calendlyUrl]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[900px] h-[80vh] p-0 overflow-hidden">
                {/* Hidden title and description for accessibility */}
                <DialogHeader className="sr-only">
                    <DialogTitle>Schedule a Meeting</DialogTitle>
                    <DialogDescription>
                        Book a time that works for you to learn more about our platform
                    </DialogDescription>
                </DialogHeader>

                {/* Loading spinner overlay */}
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                            <p className="text-sm text-gray-600">Loading calendar...</p>
                        </div>
                    </div>
                )}

                <div
                    ref={containerRef}
                    className="w-full h-full"
                    style={{
                        minWidth: '100%',
                        height: '100%',
                        border: 'none',
                        margin: 0,
                        padding: 0
                    }}
                />
            </DialogContent>
        </Dialog>
    );
}