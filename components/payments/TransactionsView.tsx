"use client";

import { TransactionsTable } from "./TransactionsTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react";

export function TransactionsView() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Transaction History</h2>
        <p className="text-muted-foreground mt-1">
          View and manage all your payment transactions
        </p>
      </div>

      {/* Main Content with Side Info */}
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Transactions Table */}
        <div>
          <TransactionsTable />
        </div>

        {/* Help Section Sidebar */}
        <div className="space-y-4">
          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-base">Understanding Your Transactions</CardTitle>
              <CardDescription className="text-sm">
                Transaction status explanations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-green-100 dark:bg-green-950 rounded-md mt-0.5">
                  <CheckCircle className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">Completed</p>
                  <p className="text-xs text-muted-foreground">
                    Payment was successful and the service has been delivered.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-yellow-100 dark:bg-yellow-950 rounded-md mt-0.5">
                  <Clock className="h-3.5 w-3.5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Pending</p>
                  <p className="text-xs text-muted-foreground">
                    Payment is being processed. This usually takes a few minutes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-red-100 dark:bg-red-950 rounded-md mt-0.5">
                  <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">Failed</p>
                  <p className="text-xs text-muted-foreground">
                    Payment could not be processed. Please try again or use a different payment method.
                  </p>
                </div>
              </div>

              {/* <div className="flex items-start gap-3">
                <div className="p-1.5 bg-gray-100 dark:bg-gray-900 rounded-md mt-0.5">
                  <AlertCircle className="h-3.5 w-3.5 text-gray-600 dark:text-gray-400" />
                </div>
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-400">Refunded</p>
                  <p className="text-xs text-muted-foreground">
                    Payment has been refunded to your original payment method.
                  </p>
                </div>
              </div> */}
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-base">Transaction Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Download invoices for completed transactions using the invoice button</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Use filters to search for specific transactions by date or status</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-medium">•</span>
                <p>Contact support if a payment remains pending for more than 24 hours</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}