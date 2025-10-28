"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CreditCard, Shield, CheckCircle } from "lucide-react";
import { reportPurchaseConversion } from '@/lib/analytics/google-ads-conversion';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface ExportPaymentModalProps {
  open: boolean;
  onClose: () => void;
  projectHash: string;
  onSuccess: () => void;
}

export const ExportPaymentModal: React.FC<ExportPaymentModalProps> = ({
  open,
  onClose,
  projectHash,
  onSuccess,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [pricing, setPricing] = useState({
    currency: 'INR',
    amount: 180,
    displayAmount: '₹180'
  });
  const [pricingLoading, setPricingLoading] = useState(true);
  const [wasPaymentCancelled, setWasPaymentCancelled] = useState(false);
  const razorpayRef = React.useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      // Clean up any residual Razorpay instances when modal opens
      if (razorpayRef.current) {
        try {
          razorpayRef.current.close();
        } catch (e) {
          // Ignore errors
        }
        razorpayRef.current = null;
      }
      
      // Force remove any existing Razorpay scripts and objects
      const existingScripts = document.querySelectorAll('script[src*="checkout.razorpay.com"]');
      existingScripts.forEach(script => script.remove());
      
      // Delete the global Razorpay object to ensure fresh initialization
      if (window.Razorpay) {
        delete (window as any).Razorpay;
      }
      
      // Remove any stuck Razorpay UI elements
      document.querySelectorAll('.razorpay-backdrop, .razorpay-container, .razorpay-iframe-container').forEach(el => el.remove());
      
      // Reset state
      setIsLoading(false);
      setWasPaymentCancelled(false);
      
      fetchPricing();
    } else {
      // Clean up when modal closes
      setIsLoading(false);
      setWasPaymentCancelled(false); // Reset cancellation flag when modal closes
      // Close any open Razorpay modal
      if (razorpayRef.current) {
        try {
          razorpayRef.current.close();
        } catch (e) {
          // Ignore errors if modal is already closed
        }
        razorpayRef.current = null;
      }
      
      // Force remove any overlay elements that might be stuck
      setTimeout(() => {
        // Remove Razorpay elements
        document.querySelectorAll('.razorpay-backdrop, .razorpay-container').forEach(el => el.remove());
        
        // Remove any stuck Radix Dialog overlays
        const overlays = document.querySelectorAll('[data-radix-portal]');
        overlays.forEach(overlay => {
          // Check if this overlay contains our payment modal
          if (overlay.innerHTML.includes('Unlock Export') || 
              overlay.innerHTML.includes('$2.00') || 
              overlay.innerHTML.includes('₹180')) {
            overlay.remove();
          }
        });
        
        // Reset all possible blocking styles
        document.body.style.cssText = document.body.style.cssText.replace(/pointer-events:\s*\w+;?/gi, '');
        document.body.style.cssText = document.body.style.cssText.replace(/overflow:\s*\w+;?/gi, '');
        document.documentElement.style.pointerEvents = '';
        document.documentElement.style.overflow = '';
        
        // Remove any element with inset-0 that might be blocking
        document.querySelectorAll('.fixed.inset-0.z-50').forEach(el => {
          if (!document.body.contains(el) || (el as HTMLElement).style.display === 'none') {
            el.remove();
          }
        });
      }, 200);
    }
  }, [open]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (razorpayRef.current) {
        try {
          razorpayRef.current.close();
        } catch (e) {
          // Ignore errors
        }
        razorpayRef.current = null;
      }
    };
  }, []);

  const fetchPricing = async () => {
    try {
      setPricingLoading(true);
      // Add cache busting and no-cache headers
      const response = await fetch('/api/pricing/export', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPricing(data);
      } else {
        console.error('Pricing API failed with status:', response.status);
      }
    } catch (error) {
      console.error('Failed to fetch pricing:', error);
    } finally {
      setPricingLoading(false);
    }
  };

  const loadRazorpayScript = (forceReload: boolean = false): Promise<boolean> => {
    return new Promise((resolve) => {
      // If force reload, remove existing script and Razorpay object
      if (forceReload) {
        // Remove existing script tags
        const existingScripts = document.querySelectorAll('script[src*="checkout.razorpay.com"]');
        existingScripts.forEach(script => script.remove());
        
        // Delete the Razorpay object
        if (window.Razorpay) {
          delete (window as any).Razorpay;
        }
      }
      
      // Check if already loaded and not forcing reload
      if (!forceReload && window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setIsLoading(true);

    try {
      // Always force reload Razorpay script to prevent residual errors
      const forceReload = true;
      if (wasPaymentCancelled) {
        setWasPaymentCancelled(false); // Reset the flag
      }
      
      // Load Razorpay script with force reload
      const scriptLoaded = await loadRazorpayScript(forceReload);
      if (!scriptLoaded) {
        throw new Error('Failed to load payment gateway');
      }

      // Create order
      const orderResponse = await fetch('/api/payments/razor/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectHash,
          paymentType: 'project_export'
        }),
      });

      if (!orderResponse.ok) {
        const error = await orderResponse.json();
        throw new Error(error.error || 'Failed to create payment order');
      }

      const { order, rz_id } = await orderResponse.json();

      // Configure Razorpay options
      const options = {
        key: rz_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Timora Screen Recorder',
        description: 'Export Project - One Time Payment',
        order_id: order.id,
        handler: async (response: any) => {
          // Verify payment
          try {
            const verifyResponse = await fetch('/api/payments/razor/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyResult = await verifyResponse.json();

            if (verifyResult.verified) {
              // Track successful payment conversion
              reportPurchaseConversion(
                response.razorpay_payment_id,
                order.amount / 100, // Convert from paise to rupees
                order.currency
              );
              
              toast({
                title: "Payment Successful!",
                description: "Your project is now being exported.",
              });
              onSuccess();
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            toast({
              title: "Payment Error",
              description: "Payment was processed but verification failed. Please contact support@ditectstudio.io.",
              variant: "destructive",
            });
          } finally {
            setIsLoading(false);
          }
        },
        prefill: {
          email: '', // You can prefill user email if available
        },
        theme: {
          color: '#3B82F6',
        },
        modal: {
          ondismiss: () => {
            setWasPaymentCancelled(true);
            setIsLoading(false);
            toast({
              title: "Payment Cancelled",
              description: "Your payment was cancelled.",
            });
          },
        },
      };

      // Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpayRef.current = razorpay;
      razorpay.open();

    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleClose = (newOpen?: boolean) => {
    // Only close if newOpen is false or undefined (closing action)
    if (newOpen === true) return;
    
    
    // Clean up Razorpay instance before closing
    if (razorpayRef.current) {
      try {
        razorpayRef.current.close();
      } catch (e) {
        // Ignore errors
      }
      razorpayRef.current = null;
    }
    
    // Force cleanup of any stuck elements and overlays
    setTimeout(() => {
      // Remove Razorpay elements
      const razorpayBackdrop = document.querySelector('.razorpay-backdrop');
      const razorpayContainer = document.querySelector('.razorpay-container');
      if (razorpayBackdrop) {
        razorpayBackdrop.remove();
      }
      if (razorpayContainer) {
        razorpayContainer.remove();
      }
      
      // Check for Radix UI Dialog overlay that might be stuck
      const radixOverlays = document.querySelectorAll('[data-radix-portal]');
      radixOverlays.forEach((overlay) => {
        // Only remove if it's related to our dialog
        const dialogContent = overlay.querySelector('[role="dialog"]');
        if (!dialogContent || dialogContent.querySelector('.sm\\:max-w-lg')) {
          overlay.remove();
        }
      });
      
      // Reset body styles
      document.body.style.pointerEvents = '';
      document.body.style.overflow = '';
      document.documentElement.style.pointerEvents = '';
      document.documentElement.style.overflow = '';
      
      // Log any remaining overlays
      const allOverlays = document.querySelectorAll('.fixed.inset-0, [style*="pointer-events"], [style*="position: fixed"]');
      if (allOverlays.length > 0) {
      }
    }, 100);
    
    setIsLoading(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Unlock Export for This Project
          </DialogTitle>
          <DialogDescription className="pt-4 space-y-4">
            {/* Payment Info Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-5 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-blue-900 dark:text-blue-200">One-time Export Fee</span>
                <div className="flex items-center gap-2">
                  {pricingLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">{pricing.displayAmount}</span>
                      <span className="text-sm text-blue-700 dark:text-blue-300">{pricing.currency}</span>
                    </>
                  )}
                </div>
              </div>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Pay once, export unlimited times for this project
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">What's included:</h4>
              <div className="grid gap-2">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Unlimited Exports</p>
                    <p className="text-xs text-muted-foreground">Export this project as many times as needed</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Full HD Quality</p>
                    <p className="text-xs text-muted-foreground">Export in your selected resolution without compression</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">No Watermarks</p>
                    <p className="text-xs text-muted-foreground">Clean export without any branding</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded">
              <Shield className="h-4 w-4" />
              <span>Secure payment powered by Razorpay</span>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-end gap-3 mt-6">
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePayment}
            disabled={isLoading}
            className="min-w-[140px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Pay & Export
              </>
            )}
          </Button>
        </div>
        
        {/* Loading message */}
        {isLoading && (
          <div className="text-center text-sm text-muted-foreground mt-2">
            <p>Preparing secure checkout...</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};