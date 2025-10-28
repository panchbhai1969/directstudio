"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/SupabaseAuthProvider";
import { useRouter } from "next/navigation";
import { PaymentsDashboardSidebar } from "@/components/payments/PaymentsDashboardSidebar";
import { BillingView } from "@/components/payments/BillingView";
import { TransactionsView } from "@/components/payments/TransactionsView";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

export default function PaymentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentView, setCurrentView] = useState("transactions");
  const [sidebarStats, setSidebarStats] = useState({
    pendingPayments: 0,
    totalSpent: 0,
    currency: "USD"
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    // Fetch sidebar stats
    fetchSidebarStats();
    
    // Listen for view change events from child components
    const handleViewChange = (event: CustomEvent) => {
      setCurrentView(event.detail);
    };
    
    window.addEventListener('change-view' as any, handleViewChange as any);
    return () => {
      window.removeEventListener('change-view' as any, handleViewChange as any);
    };
  }, []);

  const fetchSidebarStats = async () => {
    try {
      const response = await fetch("/api/payments/transactions?limit=100");
      if (response.ok) {
        const data = await response.json();
        const transactions = data.transactions;
        
        let totalSpent = 0;
        let pendingPayments = 0;
        let currency = "USD";

        transactions.forEach((t: any) => {
          if (t.status === "completed") {
            totalSpent += t.amount;
          } else if (t.status === "pending") {
            pendingPayments++;
          }
          if (!currency && t.currency) {
            currency = t.currency;
          }
        });

        setSidebarStats({
          pendingPayments,
          totalSpent,
          currency
        });
      }
    } catch (error) {
      console.error("Error fetching sidebar stats:", error);
    }
  };

  const handleViewChange = (view: string) => {
    setCurrentView(view);
  };

  const getViewTitle = () => {
    switch (currentView) {
      case "transactions":
        return "Transaction History";
      case "billing":
        return "Billing Information";
      case "support":
        return "Payment Support";
      default:
        return "Payments";
    }
  };

  const renderView = () => {
    switch (currentView) {
      case "transactions":
        return <TransactionsView />;
      case "billing":
        return <BillingView />;
      case "support":
        return (
          <div className="flex items-center justify-center h-96">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-medium">Payment Support</h3>
              <p className="text-sm text-muted-foreground">
                Get help with payment-related issues
              </p>
              <p className="text-xs text-muted-foreground">
                Email: support@timora.app
              </p>
            </div>
          </div>
        );
      default:
        return <TransactionsView />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-2">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Loading payments...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen overflow-hidden bg-background">
        <PaymentsDashboardSidebar 
          onViewChange={handleViewChange}
          currentView={currentView}
          stats={sidebarStats}
        />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/payments">
                    Payments
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{getViewTitle()}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            
            {/* User info in header */}
            <div className="ml-auto flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">{user.email}</p>
                <p className="text-xs text-muted-foreground">
                  Account ID: {user.id.slice(0, 8)}
                </p>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-6">
              {renderView()}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}