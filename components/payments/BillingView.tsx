"use client";

import { BillingInfoForm } from "./BillingInfoForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, CreditCard, FileText, Shield } from "lucide-react";

export function BillingView() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Billing Information</h2>
        <p className="text-muted-foreground mt-1">
          Manage your billing details and invoice preferences
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-950 rounded-lg">
                <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-sm font-medium">Company Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Add your company information for professional invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 dark:bg-green-950 rounded-lg">
                <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-sm font-medium">Tax Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Include VAT/GST numbers for tax compliance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 dark:bg-purple-950 rounded-lg">
                <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle className="text-sm font-medium">Secure Storage</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Your information is encrypted and secure
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content with Side Info */}
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Main Billing Form */}
        <div>
          <BillingInfoForm />
        </div>

        {/* Additional Information Sidebar */}
        <div className="space-y-4">
          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-base">Invoice Delivery</CardTitle>
              <CardDescription className="text-sm">
                How invoices are sent to you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-muted rounded-md mt-0.5">
                  <CreditCard className="h-3.5 w-3.5" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium">Automatic Invoice Generation</p>
                  <p className="text-xs text-muted-foreground">
                    Invoices are automatically generated after each successful payment and can be downloaded from your transaction history.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-muted rounded-md mt-0.5">
                  <FileText className="h-3.5 w-3.5" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium">Email Notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Payment confirmations and invoices are sent to your registered email address. You can specify a different email for invoices in the form.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-base">Billing Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Keep your billing address updated to ensure accurate invoices</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Add your Tax ID for compliance with local regulations</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Use a dedicated invoice email for better accounting management</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}