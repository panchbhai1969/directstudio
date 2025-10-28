"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";

interface BillingInfo {
  full_name: string;
  company_name: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state_province: string;
  postal_code: string;
  country: string;
  tax_id: string;
  phone: string;
  invoice_email: string;
  invoice_prefix: string;
  notes: string;
}

export function BillingInfoForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [billingInfo, setBillingInfo] = useState<BillingInfo>({
    full_name: "",
    company_name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state_province: "",
    postal_code: "",
    country: "",
    tax_id: "",
    phone: "",
    invoice_email: "",
    invoice_prefix: "INV",
    notes: ""
  });

  // Fetch existing billing information
  useEffect(() => {
    fetchBillingInfo();
  }, []);

  const fetchBillingInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/user/billing");
      if (response.ok) {
        const data = await response.json();
        setBillingInfo({
          full_name: data.full_name || "",
          company_name: data.company_name || "",
          address_line1: data.address_line1 || "",
          address_line2: data.address_line2 || "",
          city: data.city || "",
          state_province: data.state_province || "",
          postal_code: data.postal_code || "",
          country: data.country || "",
          tax_id: data.tax_id || "",
          phone: data.phone || "",
          invoice_email: data.invoice_email || "",
          invoice_prefix: data.invoice_prefix || "INV",
          notes: data.notes || ""
        });
      }
    } catch (error) {
      console.error("Error fetching billing info:", error);
      toast({
        title: "Error",
        description: "Failed to load billing information",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBillingInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/user/billing", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(billingInfo),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Billing information updated successfully"
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to update billing information",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error updating billing info:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating billing information",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing Information</CardTitle>
        <CardDescription>
          Manage your billing details and invoice preferences
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Personal Information</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={billingInfo.full_name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name (Optional)</Label>
                <Input
                  id="company_name"
                  name="company_name"
                  value={billingInfo.company_name}
                  onChange={handleInputChange}
                  placeholder="Acme Inc."
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="invoice_email">Invoice Email</Label>
                <Input
                  id="invoice_email"
                  name="invoice_email"
                  type="email"
                  value={billingInfo.invoice_email}
                  onChange={handleInputChange}
                  placeholder="billing@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={billingInfo.phone}
                  onChange={handleInputChange}
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Address</h3>
            
            <div className="space-y-2">
              <Label htmlFor="address_line1">Address Line 1</Label>
              <Input
                id="address_line1"
                name="address_line1"
                value={billingInfo.address_line1}
                onChange={handleInputChange}
                placeholder="123 Main Street"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address_line2">Address Line 2 (Optional)</Label>
              <Input
                id="address_line2"
                name="address_line2"
                value={billingInfo.address_line2}
                onChange={handleInputChange}
                placeholder="Apartment, suite, etc."
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={billingInfo.city}
                  onChange={handleInputChange}
                  placeholder="New York"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state_province">State/Province</Label>
                <Input
                  id="state_province"
                  name="state_province"
                  value={billingInfo.state_province}
                  onChange={handleInputChange}
                  placeholder="NY"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  name="postal_code"
                  value={billingInfo.postal_code}
                  onChange={handleInputChange}
                  placeholder="10001"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                name="country"
                value={billingInfo.country}
                onChange={handleInputChange}
                placeholder="United States"
              />
            </div>
          </div>

          {/* Tax and Invoice Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Tax & Invoice Settings</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tax_id">Tax ID (VAT/GST Number)</Label>
                <Input
                  id="tax_id"
                  name="tax_id"
                  value={billingInfo.tax_id}
                  onChange={handleInputChange}
                  placeholder="VAT123456789"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoice_prefix">Invoice Prefix</Label>
                <Input
                  id="invoice_prefix"
                  name="invoice_prefix"
                  value={billingInfo.invoice_prefix}
                  onChange={handleInputChange}
                  placeholder="INV"
                  maxLength={10}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Internal Notes (Optional)</Label>
              <Textarea
                id="notes"
                name="notes"
                value={billingInfo.notes}
                onChange={handleInputChange}
                placeholder="Any additional notes for your records..."
                rows={3}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Billing Information
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}