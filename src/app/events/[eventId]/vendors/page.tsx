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
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, DollarSign, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { getEventById } from "@/app/actions/event-actions";
import { getVendorsForEvent, addVendor, updateVendor, deleteVendor } from "@/app/actions/vendor-actions";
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
  notes?: string;
}

interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time?: string;
  venue?: string;
  description?: string;
}

export default function EventVendorsPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [event, setEvent] = useState<Event | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [budgetCategories, setBudgetCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch all data in parallel for better performance
    const [eventResult, vendorsResult, budgetResult] = await Promise.all([
      getEventById(eventId),
      getVendorsForEvent(eventId),
      getBudgetLinesForEvent(eventId)
    ]);

    // Process event data
    if (eventResult.success && eventResult.event) {
      setEvent(eventResult.event as Event);
    }

    // Process vendors data
    if (vendorsResult.success && vendorsResult.vendors) {
      setVendors(vendorsResult.vendors as Vendor[]);
    }

    // Process budget categories for dropdown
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

  const handleEditVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingVendor) return;

    const formData = new FormData(e.currentTarget);
    
    // Category must be selected from dropdown
    if (!selectedCategory) {
      alert("Please select a category from the dropdown");
      return;
    }
    
    formData.set("category", selectedCategory);

    const result = await updateVendor(editingVendor.id, formData, eventId);
    if (result.success) {
      setIsEditDialogOpen(false);
      setEditingVendor(null);
      setSelectedCategory("");
      fetchData();
    } else {
      alert(result.error || "Failed to update vendor");
    }
  };

  const openEditDialog = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setSelectedCategory(vendor.category);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteVendor = async () => {
    if (!editingVendor) return;

    const result = await deleteVendor(editingVendor.id, eventId);
    
    if (result.success) {
      setIsDeleteDialogOpen(false);
      setEditingVendor(null);
      fetchData();
    } else {
      alert(result.error || "Failed to delete vendor");
    }
  };

  const handleCategoryChange = (value: string) => {
    if (value === "__create_new__") {
      setIsNewCategoryDialogOpen(true);
    } else {
      setSelectedCategory(value);
    }
  };

  const handleCreateNewCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = newCategoryName.trim();
    
    if (!trimmedName) {
      alert("Please enter a category name");
      return;
    }
    
    // Check if category already exists
    if (budgetCategories.includes(trimmedName)) {
      alert("This category already exists");
      return;
    }
    
    // Add new category to the list and select it
    setBudgetCategories([...budgetCategories, trimmedName]);
    setSelectedCategory(trimmedName);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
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
        eventName={event?.name}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          eventDate={event?.date}
          eventVenue={event?.venue}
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
                      <Select 
                        value={selectedCategory} 
                        onValueChange={handleCategoryChange} 
                        required
                      >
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
                          <SelectItem value="__create_new__" className="text-sage-green font-medium">
                            + Create New Category
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 Select from budget categories or create a new one.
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
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea 
                        id="notes" 
                        name="notes" 
                        placeholder="Add any additional notes about this vendor..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsDialogOpen(false);
                          setSelectedCategory("");
                        }} 
                        className="flex-1"
                      >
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

              {/* Edit Vendor Dialog */}
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Vendor</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleEditVendor} className="space-y-4">
                    <div>
                      <Label htmlFor="edit-name">Vendor Name *</Label>
                      <Input 
                        id="edit-name" 
                        name="name" 
                        defaultValue={editingVendor?.name}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-category">Category *</Label>
                      <Select 
                        value={selectedCategory} 
                        onValueChange={handleCategoryChange} 
                        required
                      >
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
                          <SelectItem value="__create_new__" className="text-sage-green font-medium">
                            + Create New Category
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 Select from budget categories or create a new one.
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="edit-contact">Contact Phone</Label>
                      <Input 
                        id="edit-contact" 
                        name="contact" 
                        type="tel" 
                        defaultValue={editingVendor?.contact || ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-email">Email</Label>
                      <Input 
                        id="edit-email" 
                        name="email" 
                        type="email" 
                        defaultValue={editingVendor?.email || ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-total">Total Cost *</Label>
                      <Input 
                        id="edit-total" 
                        name="total" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        defaultValue={editingVendor?.total}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-paid">Amount Paid</Label>
                      <Input 
                        id="edit-paid" 
                        name="paid" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        defaultValue={editingVendor?.paid}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-dueDate">Due Date</Label>
                      <Input 
                        id="edit-dueDate" 
                        name="dueDate" 
                        type="date" 
                        defaultValue={editingVendor?.due_date || ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-notes">Notes</Label>
                      <Textarea 
                        id="edit-notes" 
                        name="notes" 
                        placeholder="Add any additional notes about this vendor..."
                        rows={3}
                        defaultValue={editingVendor?.notes || ''}
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsEditDialogOpen(false);
                          setEditingVendor(null);
                          setSelectedCategory("");
                        }} 
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1 bg-sage-green hover:bg-sage-green/90"
                      >
                        Update Vendor
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>

              {/* New Category Dialog */}
              <Dialog open={isNewCategoryDialogOpen} onOpenChange={setIsNewCategoryDialogOpen}>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Create New Category</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateNewCategory} className="space-y-4">
                    <div>
                      <Label htmlFor="new-category-name">Category Name *</Label>
                      <Input 
                        id="new-category-name"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="e.g., Entertainment, Decorations"
                        required
                        autoFocus
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        This category will be available for budget tracking and vendor assignment.
                      </p>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsNewCategoryDialogOpen(false);
                          setNewCategoryName("");
                        }} 
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1 bg-sage-green hover:bg-sage-green/90"
                      >
                        Create Category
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
                          <TableHead className="text-right">Actions</TableHead>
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
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditDialog(vendor)}
                                  className="h-8 w-8"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openDeleteDialog(vendor)}
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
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

      {/* Delete Vendor Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {editingVendor?.name} from the vendor list. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteVendor}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

