'use client'

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import React from "react";

// Custom DialogContent without the close button
const DialogContentNoClose = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg sm:max-w-2xl",
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContentNoClose.displayName = "DialogContentNoClose";
import { useState, useEffect } from 'react';
import { detectOS, markDownloadAttempted, markCompanionAppInstalled, wasDownloadAttempted, type OSType } from '@/lib/appInstallationCheck';
import { Download, CheckCircle, Monitor, Loader2, AlertCircle } from 'lucide-react';
import DownloadApp from './DownloadApp';

interface RequiredInstallationModalProps {
  open: boolean;
  onInstallationConfirmed: () => void;
}

export default function RequiredInstallationModal({
  open,
  onInstallationConfirmed
}: RequiredInstallationModalProps) {
  const [os, setOS] = useState<OSType>('other');
  const [downloadAttempted, setDownloadAttempted] = useState(false);
  const [step, setStep] = useState<'download' | 'instructions' | 'complete'>('download');
  const [selectedPlatform, setSelectedPlatform] = useState<'mac' | 'windows' | 'chrome' | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    setOS(detectOS());
    setDownloadAttempted(wasDownloadAttempted());
  }, []);

  const handleDownloadClick = (platform: 'mac' | 'windows' | 'chrome') => {
    markDownloadAttempted();
    setDownloadAttempted(true);
    setSelectedPlatform(platform);
    setStep('instructions');
  };

  const handleInstallationConfirm = async () => {
    setIsConfirming(true);

    try {
      // Mark as installed in localStorage
      markCompanionAppInstalled();

      // Save to Redis
      await fetch('/api/installation-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: selectedPlatform || os,
          version: 'latest'
        })
      });

      // Small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));

      // Show completion screen instead of redirecting
      setStep('complete');
    } catch (error) {
      console.error('Error saving installation status:', error);
      // Still show completion screen even if Redis save fails
      setStep('complete');
    } finally {
      setIsConfirming(false);
    }
  };

  const getInstructions = () => {
    // Use selected platform if available, otherwise fall back to detected OS
    const platform = selectedPlatform || detectOS();

    if (platform === 'mac') {
      return (
        <ol className="space-y-3 text-sm">
          <li className="flex gap-2">
            <span className="font-semibold">1.</span>
            <span>Open your Downloads folder and locate the DirectStudio.dmg file</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">2.</span>
            <span>Double-click the .dmg file to mount it</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">3.</span>
            <span>Drag DirectStudio to your Applications folder</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">4.</span>
            <span>Open DirectStudio from Applications (right-click and select "Open" if prompted)</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">5.</span>
            <span>Grant necessary permissions when prompted (Screen Recording, Microphone)</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">6.</span>
            <span>The app icon will appear in your menu bar when running</span>
          </li>
        </ol>
      );
    } else if (platform === 'windows') {
      return (
        <ol className="space-y-3 text-sm">
          <li className="flex gap-2">
            <span className="font-semibold">1.</span>
            <span>Open your Downloads folder and locate setup.exe</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">2.</span>
            <span>Double-click setup.exe to start the installer</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">3.</span>
            <span>If Windows Defender SmartScreen appears, click "More info" then "Run anyway"</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">4.</span>
            <span>Follow the installation wizard steps</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">5.</span>
            <span>Click "Install" and wait for completion</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">6.</span>
            <span>Launch DirectStudio from the Start Menu or Desktop shortcut</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">7.</span>
            <span>The app will run in the background (system tray)</span>
          </li>
        </ol>
      );
    } else if (platform === 'chrome') {
      return (
        <ol className="space-y-3 text-sm">
          <li className="flex gap-2">
            <span className="font-semibold">1.</span>
            <span>Click "Add to Chrome" on the Chrome Web Store page</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">2.</span>
            <span>Confirm the installation by clicking "Add extension"</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">3.</span>
            <span>Pin the extension to your toolbar for easy access (optional)</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">4.</span>
            <span>Click the extension icon to start recording browser tabs</span>
          </li>
          <li className="flex gap-2">
            <span className="font-semibold">5.</span>
            <span>Grant permissions when prompted (Microphone, Tab recording)</span>
          </li>
        </ol>
      );
    }
    return null;
  };

  if (os === 'other') {
    return (
      <Dialog open={open} onOpenChange={() => {}}>
        <DialogContentNoClose className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Unsupported Operating System</DialogTitle>
            <DialogDescription>
              DirectStudio companion app is currently available for Mac and Windows only.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-6">
            <Monitor className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground text-center">
              Please access this application from a Mac or Windows computer to use the screen recording features.
            </p>
          </div>
        </DialogContentNoClose>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContentNoClose 
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {step === 'download' && 'Install DirectStudio to Continue'}
            {step === 'instructions' && 'Installation Steps'}
            {step === 'complete' && 'Installation Saved Successfully!'}
          </DialogTitle>
          <DialogDescription>
            {step === 'download' && 'A companion app is required to record your screen and capture relevant metadata.'}
            {step === 'instructions' && 'Follow these steps to complete the installation:'}
            {step === 'complete' && 'Your installation has been confirmed.'}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {step === 'download' && (
            <div className="space-y-6">
              {/* Why it's needed - compact banner */}
              <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3 border border-blue-200">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>Why needed?</strong> The companion app is required to record your screen and capture relevant metadata like cursor movements and system audio.
                </p>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Choose your platform</span>
                  </div>
                </div>
                <DownloadApp mode="large" onDownloadClick={handleDownloadClick} />
              </div>
            </div>
          )}

          {step === 'instructions' && (
            <div className="space-y-4">
              {/* Chrome Extension Limitations Banner */}
              {(selectedPlatform === 'chrome') && (
                <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200">
                  <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-orange-900 dark:text-orange-100 mb-1">Limited Features</p>
                    <p className="text-orange-700 dark:text-orange-300 text-xs">
                      Chrome Extension does not support: Face camera, Animated cursor, or System audio capture
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium mb-3 text-sm">
                  {(selectedPlatform || detectOS()) === 'mac'
                    ? 'macOS Installation Instructions:'
                    : (selectedPlatform || detectOS()) === 'windows'
                    ? 'Windows Installation Instructions:'
                    : 'Chrome Extension Installation:'}
                </h4>
                {getInstructions()}
              </div>
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  {(selectedPlatform === 'chrome')
                    ? 'Once installed, click the extension icon to start recording browser tabs'
                    : 'Once installed, the app will automatically connect with your browser'}
                </p>
              </div>
            </div>
          )}

          {step === 'complete' && (
            <div className="space-y-6">
              {/* Success Icon and Call to Action */}
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-6 rounded-full bg-green-100 dark:bg-green-900 p-4">
                  <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>

                {/* Prominent Call to Action */}
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-700 dark:to-blue-700 text-white rounded-xl p-6 shadow-lg max-w-md mb-4">
                  <p className="text-lg font-bold mb-2">
                    Next Step: Open DirectStudio {
                      selectedPlatform === 'chrome'
                        ? 'Chrome Extension'
                        : selectedPlatform === 'mac' || (!selectedPlatform && detectOS() === 'mac')
                        ? 'Mac App'
                        : 'Windows App'
                    }
                  </p>
                  <p className="text-sm opacity-90">
                    To continue, please open the DirectStudio {
                      selectedPlatform === 'chrome'
                        ? 'Chrome extension'
                        : selectedPlatform === 'mac' || (!selectedPlatform && detectOS() === 'mac')
                        ? 'Mac app'
                        : 'Windows app'
                    } you just installed.
                  </p>
                </div>
              </div>

              {/* Platform-Specific Launch Instructions */}
              <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  How to open the app:
                </h4>
                {(selectedPlatform === 'mac' || (!selectedPlatform && detectOS() === 'mac')) && (
                  <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Open your <strong>Applications</strong> folder</span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Find and double-click <strong>DirectStudio</strong></span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>The app will appear in your menu bar at the top of the screen</span>
                    </li>
                  </ul>
                )}
                {(selectedPlatform === 'windows' || (!selectedPlatform && detectOS() === 'windows')) && (
                  <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Click the <strong>Start Menu</strong> or search for "DirectStudio"</span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Click the <strong>DirectStudio</strong> shortcut</span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>The app will run in the background (system tray)</span>
                    </li>
                  </ul>
                )}
                {selectedPlatform === 'chrome' && (
                  <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Look for the <strong>DirectStudio extension icon</strong> in your browser toolbar</span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>Click the extension icon to start recording</span>
                    </li>
                    <li className="flex gap-2">
                      <span>•</span>
                      <span>If you don't see it, click the puzzle icon and pin DirectStudio</span>
                    </li>
                  </ul>
                )}
              </div>

              {/* Important Note */}
              <div className="bg-amber-50 dark:bg-amber-950 rounded-lg p-4 border border-amber-200">
                <p className="text-sm text-amber-900 dark:text-amber-100">
                  <strong>Important:</strong> You need to use the installed {selectedPlatform === 'chrome' ? 'extension' : 'desktop app'} to access the editor and recording features. This browser page is only for initial setup.
                </p>
              </div>
            </div>
          )}

        </div>

        <DialogFooter className="flex-col sm:flex-col gap-3">
          {step === 'download' && (
            <>
              <Button
                onClick={() => setStep('instructions')}
                disabled={!downloadAttempted}
                className="w-full"
              >
                {downloadAttempted ? 'Next: Installation Instructions' : 'Download the app first'}
              </Button>
              {/* <HelpButton autoOpen={false} className="w-full" /> */}
            </>
          )}

          {step === 'instructions' && (
            <>
              <Button
                onClick={handleInstallationConfirm}
                className="w-full"
                disabled={isConfirming}
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Confirming Installation...
                  </>
                ) : (
                  "I've Installed the App"
                )}
              </Button>
              {/* <HelpButton autoOpen={false} className="w-full" /> */}
            </>
          )}

          {step === 'complete' && (
            <>
              <Button
                onClick={async () => {
                  // Clear localStorage
                  localStorage.removeItem('companion_app_installed');

                  // Clear Redis
                  try {
                    await fetch('/api/installation-status', {
                      method: 'DELETE'
                    });
                  } catch (error) {
                    console.error('Error clearing installation status:', error);
                  }

                  // Reset states and go back to download page
                  setDownloadAttempted(false);
                  setSelectedPlatform(null);
                  setStep('download');
                }}
                variant="outline"
                className="w-full"
              >
                Go Back
              </Button>
              {/* <HelpButton autoOpen={false} className="w-full" /> */}
            </>
          )}
        </DialogFooter>
      </DialogContentNoClose>
    </Dialog>
  );
}