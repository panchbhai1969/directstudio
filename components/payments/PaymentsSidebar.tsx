"use client";

import { useState, useEffect } from "react";
import { BillingInfoForm } from "./BillingInfoForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  CreditCard, 
  TrendingUp, 
  CheckCircle,
  XCircle,
  Clock,
  DollarSign
} from "lucide-react";

interface PaymentStats {
  totalSpent: number;
  totalTransactions: number;
  completedTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  lastPaymentDate: string | null;
  primaryCurrency: string;
}

export function PaymentsSidebar() {
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentStats();
  }, []);

  const fetchPaymentStats = async () => {
    try {
      // Fetch all transactions to calculate stats
      const response = await fetch("/api/payments/transactions?limit=100");
      if (response.ok) {
        const data = await response.json();
        const transactions = data.transactions;

        // Calculate statistics
        const stats: PaymentStats = {
          totalSpent: 0,
          totalTransactions: transactions.length,
          completedTransactions: 0,
          pendingTransactions: 0,
          failedTransactions: 0,
          lastPaymentDate: null,
          primaryCurrency: "USD"
        };

        transactions.forEach((t: any) => {
          if (t.status === "completed") {
            stats.totalSpent += t.amount;
            stats.completedTransactions++;
          } else if (t.status === "pending") {
            stats.pendingTransactions++;
          } else if (t.status === "failed") {
            stats.failedTransactions++;
          }

          // Track primary currency
          if (t.currency && stats.completedTransactions === 1) {
            stats.primaryCurrency = t.currency;
          }
        });

        // Get last payment date
        if (transactions.length > 0) {
          const sortedTransactions = [...transactions].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          stats.lastPaymentDate = sortedTransactions[0].created_at;
        }

        setStats(stats);
      }
    } catch (error) {
      console.error("Error fetching payment stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === "INR" ? "₹" : "$";
    return `${symbol}${(amount / 100).toFixed(2)}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return `${Math.floor(diffInDays / 365)} years ago`;
  };

  return (
    <div className="space-y-6">
      {/* Payment Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Overview</CardTitle>
          <CardDescription>
            Your payment statistics at a glance
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : stats ? (
            <div className="space-y-4">
              {/* Total Spent */}
              <div className="flex items-start justify-between p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(stats.totalSpent, stats.primaryCurrency)}
                  </p>
                </div>
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              {/* Transaction Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Completed</p>
                      <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                        {stats.completedTransactions}
                      </p>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                </div>

                <div className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Pending</p>
                      <p className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">
                        {stats.pendingTransactions}
                      </p>
                    </div>
                    <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                </div>

                <div className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Failed</p>
                      <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                        {stats.failedTransactions}
                      </p>
                    </div>
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                </div>

                <div className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Total</p>
                      <p className="text-lg font-semibold">
                        {stats.totalTransactions}
                      </p>
                    </div>
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Last Payment */}
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Payment</span>
                  <Badge variant="outline" className="text-xs">
                    {formatDate(stats.lastPaymentDate)}
                  </Badge>
                </div>
              </div>

              {/* Success Rate */}
              {stats.totalTransactions > 0 && (
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Success Rate</span>
                    <span className="text-sm font-medium">
                      {((stats.completedTransactions / stats.totalTransactions) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-green-600 dark:bg-green-400 h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(stats.completedTransactions / stats.totalTransactions) * 100}%`
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No payment data available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Billing Information Form */}
      <BillingInfoForm />
    </div>
  );
}