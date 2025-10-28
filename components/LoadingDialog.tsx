"use client";

import * as React from "react";
import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface LoadingDialogProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  showProgress?: boolean;
  progress?: number;
  status?: "loading" | "success" | "error" | "warning" | null;
  autoCloseDelay?: number; // milliseconds to auto-close on success/warning
  onClose?: () => void;
}

export default function LoadingDialog({
  isOpen,
  title = "Processing",
  description = "Please wait...",
  showProgress = false,
  progress = 0,
  status = "loading",
  autoCloseDelay = 2000,
  onClose,
}: LoadingDialogProps) {
  // Auto-close on success or warning
  useEffect(() => {
    if ((status === "success" || status === "warning") && onClose && autoCloseDelay > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [status, onClose, autoCloseDelay]);

  const getIcon = () => {
    switch (status) {
      case "loading":
        return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
      case "success":
        return <CheckCircle className="h-12 w-12 text-green-500" />;
      case "error":
        return <XCircle className="h-12 w-12 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-12 w-12 text-yellow-500" />;
      default:
        return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      case "warning":
        return "text-yellow-600";
      default:
        return "";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={status === "error" ? onClose : undefined}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex flex-col items-center space-y-4 py-4">
            {getIcon()}
            <DialogTitle className={`text-center ${getStatusColor()}`}>
              {title}
            </DialogTitle>
            <DialogDescription className="text-center">
              {description}
            </DialogDescription>
            
            {showProgress && status === "loading" && (
              <div className="w-full space-y-2">
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-center text-muted-foreground">
                  {Math.round(progress)}% completed
                </p>
              </div>
            )}
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}