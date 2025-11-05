"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "next-themes";
import { EventSidebar } from "@/components/EventSidebar";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getEventById } from "@/app/actions/event-actions";
import { getVendorsForEvent, addVendor } from "@/app/actions/vendor-actions";
import { getBudgetLinesForEvent } from "@/app/actions/budget-actions";

interface Vendor {
  id: string;
  name: string;
  category: string;
  contact?: string;
  email?: string;
  total: number;
  paid: number;
  due_date?: string;
  status: string;
}

export default function EventVendorsPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [eventName, setEventName] = useState("");
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    const eventResult = await getEventById(eventId);
    if (eventResult.success && eventResult.event) {
      setEventName(eventResult.event.name);
    }

    const vendorsResult = await getVendorsForEvent(eventId);
    if (vendorsResult.success && vendorsResult.vendors) {
      setVendors(vendorsResult.vendors as Vendor[]);
    }

    // Fetch budget categories for dropdown
    const budgetResult = await getBudgetLinesForEvent(eventId);
    if (budgetResult.success && budgetResult.budgetLines) {
      const categories = budgetResult.budgetLines.map((line: any) => line.category);
      // Always include "Others" category for miscellaneous expenses
      if (!categories.includes("Others")) {
        categories.push("Others");
      }
      setBudgetCategories(categories);
    } else {
      // If no budget categories exist, at least show "Others"
      setBudgetCategories(["Others"]);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const handleAddVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Category must be selected from dropdown
    if (!selectedCategory) {
      alert("Please select a category from the dropdown");
      return;
    }
    
    formData.set("category", selectedCategory);
    formData.append("eventId", eventId);

    const result = await addVendor(formData);
    if (result.success) {
      setIsDialogOpen(false);
      setSelectedCategory("");
      fetchData();
      (e.target as HTMLFormElement).reset();
    } else {
      alert(result.error || "Failed to add vendor");
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      'paid': { bg: "var(--sage-green)/20", color: "var(--sage-green)" },
      'partial': { bg: "var(--light-gold)", color: "var(--muted-gold)" },
      'pending': { bg: "var(--light-blush)", color: "var(--blush-pink)" }
    };
    const style = styles[status as keyof typeof styles] || styles.pending;
    
    return (
      <Badge 
        variant="outline" 
        style={{ 
          backgroundColor: style.bg, 
          borderColor: style.color, 
          color: style.color 
        }}
      >
        {status}
      </Badge>
    );
  };

  const totalBudget = vendors.reduce((sum, v) => sum + Number(v.total), 0);
  const totalPaid = vendors.reduce((sum, v) => sum + Number(v.paid), 0);
  const remaining = totalBudget - totalPaid;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <EventSidebar 
        eventId={eventId}
        eventName={eventName}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                  Vendors
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage your vendor contacts and payments
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-sage-green hover:bg-sage-green/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Vendor
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Vendor</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddVendor} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Vendor Name *</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select value={selectedCategory} onValueChange={setSelectedCategory} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a budget category" />
                        </SelectTrigger>
                        <SelectContent>
                          {budgetCategories.length === 0 ? (
                            <SelectItem value="none" disabled>
                              No budget categories yet
                            </SelectItem>
                          ) : (
                            budgetCategories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 Select from budget categories. Use "Others" for miscellaneous expenses.
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="contact">Contact Phone</Label>
                      <Input id="contact" name="contact" type="tel" />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" />
                    </div>
                    <div>
                      <Label htmlFor="total">Total Cost *</Label>
                      <Input id="total" name="total" type="number" step="0.01" min="0" required />
                    </div>
                    <div>
                      <Label htmlFor="paid">Amount Paid</Label>
                      <Input id="paid" name="paid" type="number" step="0.01" min="0" defaultValue="0" />
                    </div>
                    <div>
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input id="dueDate" name="dueDate" type="date" />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1 bg-sage-green hover:bg-sage-green/90"
                      >
                        Add Vendor
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 text-2xl font-bold">
                    <DollarSign className="h-6 w-6" />
                    {totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground">Total Budget</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 text-2xl font-bold text-sage-green">
                    <DollarSign className="h-6 w-6" />
                    {totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground">Total Paid</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 text-2xl font-bold text-blush-pink">
                    <DollarSign className="h-6 w-6" />
                    {remaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground">Remaining</p>
                </CardContent>
              </Card>
            </div>

            {/* Vendors Table */}
            <Card>
              <CardHeader>
                <CardTitle>Vendor List ({vendors.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
                  </div>
                ) : vendors.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No vendors added yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="hidden md:table-cell">Contact</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Paid</TableHead>
                          <TableHead className="hidden lg:table-cell">Due Date</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vendors.map((vendor) => (
                          <TableRow key={vendor.id}>
                            <TableCell className="font-medium">{vendor.name}</TableCell>
                            <TableCell>{vendor.category}</TableCell>
                            <TableCell className="hidden md:table-cell">
                              {vendor.contact || vendor.email || '—'}
                            </TableCell>
                            <TableCell className="text-right">
                              ${Number(vendor.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="text-right">
                              ${Number(vendor.paid).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">{vendor.due_date || '—'}</TableCell>
                            <TableCell>{getStatusBadge(vendor.status)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

