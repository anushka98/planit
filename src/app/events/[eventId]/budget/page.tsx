"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { EventSidebar } from "@/components/EventSidebar";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Plus, Loader2, DollarSign, TrendingUp, AlertCircle, Edit2, Trash2, PieChart } from "lucide-react";
import { getEventById, updateEventTotalBudget } from "@/app/actions/event-actions";
import { getBudgetLinesForEvent, addBudgetLine, updateBudgetLine, deleteBudgetLine } from "@/app/actions/budget-actions";

// Dynamically import chart components to avoid SSR issues
const BudgetPieChart = dynamic(
  () => import("@/components/charts/BudgetPieChart").then((mod) => mod.BudgetPieChart),
  { 
    ssr: false,
    loading: () => <div className="h-64 flex items-center justify-center text-muted-foreground">Loading chart...</div>
  }
);

const BudgetBarChart = dynamic(
  () => import("@/components/charts/BudgetBarChart").then((mod) => mod.BudgetBarChart),
  { 
    ssr: false,
    loading: () => <div className="h-80 flex items-center justify-center text-muted-foreground">Loading chart...</div>
  }
);

interface BudgetLine {
  id: string;
  category: string;
  budgeted: number;
  spent: number;
}

interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time?: string;
  venue?: string;
  description?: string;
  total_budget?: number;
}

export default function EventBudgetPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [event, setEvent] = useState<Event | null>(null);
  const [totalBudget, setTotalBudget] = useState(0);
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isTotalBudgetDialogOpen, setIsTotalBudgetDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<BudgetLine | null>(null);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch all data in parallel for better performance
    const [eventResult, budgetResult] = await Promise.all([
      getEventById(eventId),
      getBudgetLinesForEvent(eventId)
    ]);

    // Process event data
    if (eventResult.success && eventResult.event) {
      setEvent(eventResult.event as Event);
      setTotalBudget(Number(eventResult.event.total_budget) || 0);
    }

    // Process budget data
    if (budgetResult.success && budgetResult.budgetLines) {
      // "Others" is just a normal category - user can manually budget for it
      // We don't auto-fill it with remaining budget
      setBudgetLines(budgetResult.budgetLines as BudgetLine[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const handleAddBudgetLine = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("eventId", eventId);

    const result = await addBudgetLine(formData);
    if (result.success) {
      setIsDialogOpen(false);
      fetchData();
      (e.target as HTMLFormElement).reset();
    } else {
      console.error("Failed to add budget line:", result.error);
      alert(result.error || "Failed to add budget category. Please try again.");
    }
  };

  const handleSetTotalBudget = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const budget = parseFloat(formData.get("totalBudget") as string);

    const result = await updateEventTotalBudget(eventId, budget);
    if (result.success) {
      setIsTotalBudgetDialogOpen(false);
      fetchData();
    } else {
      console.error("Failed to update total budget:", result.error);
      alert(result.error || "Failed to update total budget. Please try again.");
    }
  };

  const handleEditBudgetLine = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingLine) return;

    const formData = new FormData(e.currentTarget);
    const data = {
      category: formData.get("category") as string,
      budgeted: parseFloat(formData.get("budgeted") as string),
      spent: parseFloat(formData.get("spent") as string),
    };

    const result = await updateBudgetLine(editingLine.id, data, eventId);
    if (result.success) {
      setIsEditDialogOpen(false);
      setEditingLine(null);
      fetchData();
    } else {
      console.error("Failed to update budget line:", result.error);
      alert(result.error || "Failed to update budget category. Please try again.");
    }
  };

  const handleDeleteBudgetLine = async (lineId: string) => {
    if (!confirm("Are you sure you want to delete this budget category?")) return;

    const result = await deleteBudgetLine(lineId, eventId);
    if (result.success) {
      fetchData();
    } else {
      console.error("Failed to delete budget line:", result.error);
      alert(result.error || "Failed to delete budget category. Please try again.");
    }
  };

  const openEditDialog = (line: BudgetLine) => {
    setEditingLine(line);
    setIsEditDialogOpen(true);
  };

  const totalBudgeted = budgetLines.reduce((sum, line) => sum + Number(line.budgeted), 0);
  const totalSpent = budgetLines.reduce((sum, line) => sum + Number(line.spent), 0);
  const remaining = totalBudgeted - totalSpent;
  const percentageSpent = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
  
  // Calculate unallocated budget (Total Budget - Total Allocated)
  const unallocatedBudget = totalBudget > 0 ? Math.max(0, totalBudget - totalBudgeted) : 0;

  const getProgressColor = (spent: number, budgeted: number) => {
    const percentage = budgeted > 0 ? (spent / budgeted) * 100 : 0;
    if (percentage > 100) return "text-red-600 dark:text-red-400";
    if (percentage > 90) return "text-orange-600 dark:text-orange-400";
    if (percentage > 75) return "text-yellow-600 dark:text-yellow-400";
    return "text-sage-green";
  };

  // Prepare chart data
  const pieChartData = budgetLines.map((line, index) => {
    const colors = [
      '#8B9D83', // sage green
      '#E8B4B8', // blush pink
      '#9B87B8', // purple
      '#F4A460', // sandy brown
      '#87CEEB', // sky blue
      '#DDA0DD', // plum
      '#F0E68C', // khaki
      '#FFB6C1', // light pink
      '#B0C4DE', // light steel blue
      '#DEB887', // burlywood
    ];
    return {
      name: line.category,
      value: Number(line.budgeted),
      color: colors[index % colors.length]
    };
  });

  const barChartData = budgetLines.map((line) => ({
    name: line.category,
    Budgeted: Number(line.budgeted),
    Spent: Number(line.spent)
  }));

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
                  Budget
                </h1>
                <p className="text-muted-foreground mt-1">
                  Track your event expenses and budget
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <Dialog open={isTotalBudgetDialogOpen} onOpenChange={setIsTotalBudgetDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">
                      <DollarSign className="mr-2 h-4 w-4" />
                      Set Total Budget
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Set Total Budget</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSetTotalBudget} className="space-y-4">
                      <div>
                        <Label htmlFor="totalBudget">Total Budget Amount *</Label>
                        <Input 
                          id="totalBudget" 
                          name="totalBudget" 
                          type="number" 
                          step="0.01" 
                          min="0" 
                          defaultValue={totalBudget}
                          placeholder="Enter total budget"
                          required 
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          This is the total amount you plan to spend on this event
                        </p>
                      </div>
                      <div className="flex gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsTotalBudgetDialogOpen(false)} className="flex-1">
                          Cancel
                        </Button>
                        <Button type="submit" className="flex-1 bg-sage-green hover:bg-sage-green/90">
                          Save Budget
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-sage-green hover:bg-sage-green/90 w-full sm:w-auto">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Category
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add Budget Category</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddBudgetLine} className="space-y-4">
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <Input id="category" name="category" placeholder="e.g., Catering, Venue" required />
                      </div>
                      <div>
                        <Label htmlFor="budgeted">Budgeted Amount *</Label>
                        <Input id="budgeted" name="budgeted" type="number" step="0.01" min="0" required />
                      </div>
                      <div>
                        <Label htmlFor="spent">Amount Spent</Label>
                        <Input id="spent" name="spent" type="number" step="0.01" min="0" defaultValue="0" />
                      </div>
                      <div className="flex gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                          Cancel
                        </Button>
                        <Button type="submit" className="flex-1 bg-sage-green hover:bg-sage-green/90">
                          Add Category
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Edit Budget Line Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Budget Category</DialogTitle>
                </DialogHeader>
                {editingLine && (
                  <form onSubmit={handleEditBudgetLine} className="space-y-4">
                    <div>
                      <Label htmlFor="edit-category">Category *</Label>
                      <Input 
                        id="edit-category" 
                        name="category" 
                        placeholder="e.g., Catering, Venue" 
                        defaultValue={editingLine.category}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-budgeted">Budgeted Amount *</Label>
                      <Input 
                        id="edit-budgeted" 
                        name="budgeted" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        defaultValue={editingLine.budgeted}
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-spent">Amount Spent</Label>
                      <Input 
                        id="edit-spent" 
                        name="spent" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        defaultValue={editingLine.spent}
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-sage-green hover:bg-sage-green/90">
                        Save Changes
                      </Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    <div>
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        ${totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">Total Budget</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="text-2xl font-bold">
                        ${totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">Allocated to Categories</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        ${unallocatedBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">Unallocated Budget</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-sage-green" />
                    <div>
                      <div className="text-2xl font-bold text-sage-green">
                        ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">Total Spent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blush-pink" />
                    <div>
                      <div className={`text-2xl font-bold ${
                        totalBudget > 0 && totalBudgeted > totalBudget 
                          ? 'text-orange-600 dark:text-orange-400' 
                          : remaining < 0 
                            ? 'text-red-600 dark:text-red-400' 
                            : 'text-blush-pink'
                      }`}>
                        ${Math.abs(remaining).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {remaining < 0 ? 'Over Spent' : 'Unspent'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="text-2xl font-bold">
                        {percentageSpent.toFixed(1)}%
                      </div>
                      <p className="text-xs text-muted-foreground">Budget Used</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Budget Allocation Warning */}
            {totalBudget > 0 && totalBudgeted > totalBudget && (
              <Card className="border-orange-500 bg-orange-50 dark:bg-orange-950/20">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-orange-900 dark:text-orange-100">
                        Budget Allocation Exceeds Total Budget
                      </h3>
                      <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                        Your allocated budget (${totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2 })}) 
                        exceeds your set total budget (${totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}) 
                        by ${(totalBudgeted - totalBudget).toLocaleString('en-US', { minimumFractionDigits: 2 })}. 
                        Consider adjusting your category budgets or increasing your total budget.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Unallocated Budget Warning */}
            {totalBudget > 0 && unallocatedBudget > 0 && (
              <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-blue-900 dark:text-blue-100 text-sm">
                        Unallocated Budget Available
                      </h3>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        You have ${unallocatedBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })} of unallocated budget. 
                        Consider allocating it to categories or keeping it as a buffer for unexpected expenses. 
                        Use the "Others" category for miscellaneous costs.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Overall Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Overall Budget Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Spent: ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    <span>Allocated: ${totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <Progress value={percentageSpent} className="h-3" />
                  <div className="text-xs text-muted-foreground text-right">
                    {percentageSpent.toFixed(1)}% of allocated budget spent
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Budget Visualization Charts */}
            {budgetLines.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Budget Allocation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BudgetPieChart data={pieChartData} />
                  </CardContent>
                </Card>

                {/* Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Budget vs Spending</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BudgetBarChart data={barChartData} />
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Budget Breakdown Table */}
            <Card>
              <CardHeader>
                <CardTitle>Budget Breakdown ({budgetLines.length} categories)</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
                  </div>
                ) : budgetLines.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No budget categories added yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Budgeted</TableHead>
                          <TableHead className="text-right hidden lg:table-cell">Split %</TableHead>
                          <TableHead className="text-right">Spent</TableHead>
                          <TableHead className="text-right hidden sm:table-cell">Remaining</TableHead>
                          <TableHead className="hidden xl:table-cell">Progress</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {budgetLines.map((line) => {
                          const lineRemaining = Number(line.budgeted) - Number(line.spent);
                          const linePercentage = line.budgeted > 0 ? (Number(line.spent) / Number(line.budgeted)) * 100 : 0;
                          const budgetSplit = totalBudget > 0 ? (Number(line.budgeted) / totalBudget) * 100 : 0;
                          
                          return (
                            <TableRow key={line.id}>
                              <TableCell className="font-medium">{line.category}</TableCell>
                              <TableCell className="text-right">
                                ${Number(line.budgeted).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell className="text-right hidden lg:table-cell">
                                <span className={`font-medium ${
                                  totalBudget > 0 && budgetSplit > 50 
                                    ? 'text-orange-600 dark:text-orange-400' 
                                    : 'text-muted-foreground'
                                }`}>
                                  {totalBudget > 0 ? budgetSplit.toFixed(1) : '—'}%
                                </span>
                              </TableCell>
                              <TableCell className={`text-right ${getProgressColor(Number(line.spent), Number(line.budgeted))}`}>
                                ${Number(line.spent).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell className={`text-right hidden sm:table-cell ${lineRemaining < 0 ? 'text-red-600' : ''}`}>
                                ${Math.abs(lineRemaining).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                {lineRemaining < 0 && ' over'}
                              </TableCell>
                              <TableCell className="hidden xl:table-cell">
                                <div className="flex items-center gap-2">
                                  <Progress value={linePercentage} className="h-2 flex-1" />
                                  <span className="text-xs text-muted-foreground min-w-[45px]">
                                    {linePercentage.toFixed(0)}%
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => openEditDialog(line)}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                    onClick={() => handleDeleteBudgetLine(line.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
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

