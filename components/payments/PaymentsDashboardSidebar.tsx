"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { 
  CreditCard, 
  FileText, 
  User,
  Receipt,
  TrendingUp,
  DollarSign
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PaymentsDashboardSidebarProps extends React.ComponentProps<typeof Sidebar> {
  onViewChange: (view: string) => void;
  currentView: string;
  stats?: {
    pendingPayments?: number;
    totalSpent?: number;
    currency?: string;
  };
}

const menuItems = [
  {
    title: "Payments",
    items: [
      {
        id: "transactions",
        title: "Transaction History",
        icon: Receipt,
        description: "View all payment transactions"
      },
      {
        id: "billing",
        title: "Billing Information",
        icon: User,
        description: "Manage your billing details"
      },
    ]
  }
];

export function PaymentsDashboardSidebar({ 
  onViewChange, 
  currentView,
  stats,
  ...props 
}: PaymentsDashboardSidebarProps) {
  const formatCurrency = (amount: number, currency: string = "USD") => {
    const symbol = currency === "INR" ? "₹" : "$";
    return `${symbol}${amount.toFixed(2)}`;
  };

  return (
    <Sidebar {...props}>
      <SidebarHeader className="border-b">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Payments</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage billing and transactions
          </p>
        </div>
        
        {/* Quick Stats */}
        {stats && stats.pendingPayments !== undefined && stats.pendingPayments > 0 && (
          <div className="px-4 pb-4 space-y-2">
            <div className="flex items-center justify-between p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                <span className="text-xs text-yellow-700 dark:text-yellow-500">Pending</span>
              </div>
              <Badge variant="secondary" className="h-5 text-xs">
                {stats.pendingPayments}
              </Badge>
            </div>
          </div>
        )}
      </SidebarHeader>
      
      <SidebarContent>
        {menuItems.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => onViewChange(item.id)}
                        className={cn(
                          "w-full cursor-pointer transition-colors",
                          isActive && "bg-muted font-medium"
                        )}
                      >
                        <div className="flex items-start gap-3 w-full">
                          <div className={cn(
                            "p-1.5 rounded-md transition-colors",
                            isActive 
                              ? "bg-primary/10 text-primary" 
                              : "text-muted-foreground"
                          )}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 text-left">
                            <div className={cn(
                              "text-sm",
                              isActive && "text-primary"
                            )}>
                              {item.title}
                            </div>
                            {item.description && (
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {item.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        
      </SidebarContent>
      
      <SidebarFooter className="border-t">
        <div className="p-4 text-xs text-muted-foreground">
          <p>Need help with payments?</p>
          <a 
            href="#" 
            className="text-primary hover:underline"
            onClick={(e) => {
              e.preventDefault();
              onViewChange("support");
            }}
          >
            support@ditectstudio.io
          </a>
        </div>
      </SidebarFooter>
      
      <SidebarRail />
    </Sidebar>
  );
}