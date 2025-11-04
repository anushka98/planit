"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { TrendingUp, TrendingDown } from "lucide-react";

// Dynamically import chart component to avoid SSR issues
const BudgetBarChart = dynamic(
  () => import("./charts/BudgetBarChart").then((mod) => mod.BudgetBarChart),
  { 
    ssr: false,
    loading: () => <div className="h-80 flex items-center justify-center text-muted-foreground">Loading chart...</div>
  }
);

interface BudgetCategory {
  category: string;
  budgeted: number;
  spent: number;
  remaining: number;
}

const budgetData: BudgetCategory[] = [
  { category: "Venue", budgeted: 15000, spent: 15000, remaining: 0 },
  { category: "Catering", budgeted: 12000, spent: 6000, remaining: 6000 },
  { category: "Photography", budgeted: 4000, spent: 1000, remaining: 3000 },
  { category: "Florals", budgeted: 5000, spent: 0, remaining: 5000 },
  { category: "Decor", budgeted: 3500, spent: 3500, remaining: 0 },
  { category: "Entertainment", budgeted: 3000, spent: 500, remaining: 2500 },
  { category: "Cake", budgeted: 800, spent: 0, remaining: 800 },
  { category: "Invitations", budgeted: 600, spent: 600, remaining: 0 },
  { category: "Favors", budgeted: 400, spent: 200, remaining: 200 },
  { category: "Transportation", budgeted: 1200, spent: 0, remaining: 1200 },
  { category: "Miscellaneous", budgeted: 1500, spent: 400, remaining: 1100 },
];

const chartData = budgetData.map(item => ({
  name: item.category,
  Budgeted: item.budgeted,
  Spent: item.spent
}));

export function Budget() {
  const totalBudget = budgetData.reduce((sum, item) => sum + item.budgeted, 0);
  const totalSpent = budgetData.reduce((sum, item) => sum + item.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const percentageSpent = (totalSpent / totalBudget) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-6"
    >
      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
            <h3 className="text-3xl mb-1" style={{ fontFamily: 'var(--font-serif)' }}>
              ${totalBudget.toLocaleString()}
            </h3>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
            <h3 className="text-3xl mb-1" style={{ fontFamily: 'var(--font-serif)', color: 'var(--blush-pink)' }}>
              ${totalSpent.toLocaleString()}
            </h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3" strokeWidth={1.5} />
              {percentageSpent.toFixed(1)}% of budget
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Remaining</p>
            <h3 className="text-3xl mb-1" style={{ fontFamily: 'var(--font-serif)', color: 'var(--sage-green)' }}>
              ${totalRemaining.toLocaleString()}
            </h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingDown className="w-3 h-3" strokeWidth={1.5} />
              {(100 - percentageSpent).toFixed(1)}% available
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Categories</p>
            <h3 className="text-3xl mb-1" style={{ fontFamily: 'var(--font-serif)' }}>
              {budgetData.length}
            </h3>
            <p className="text-xs text-muted-foreground">Budget line items</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Budget vs Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <BudgetBarChart data={chartData} />
          </CardContent>
        </Card>

        {/* Detailed Breakdown Table */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-hidden max-h-80 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-accent/50">
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Budget</TableHead>
                    <TableHead className="text-right">Spent</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgetData.map((item) => {
                    const percentUsed = (item.spent / item.budgeted) * 100;
                    return (
                      <TableRow key={item.category} className="hover:bg-accent/30 transition-colors">
                        <TableCell>{item.category}</TableCell>
                        <TableCell className="text-right">
                          ${item.budgeted.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right" style={{ color: 'var(--blush-pink)' }}>
                          ${item.spent.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div>
                            <span style={{ color: item.remaining === 0 ? 'var(--muted-foreground)' : 'var(--sage-green)' }}>
                              ${item.remaining.toLocaleString()}
                            </span>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {percentUsed.toFixed(0)}% used
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress Bars */}
      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Budget Utilization</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {budgetData.slice(0, 6).map((item) => {
            const percentage = (item.spent / item.budgeted) * 100;
            return (
              <div key={item.category}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">{item.category}</span>
                  <span className="text-sm text-muted-foreground">
                    ${item.spent.toLocaleString()} / ${item.budgeted.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 bg-accent rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ 
                      backgroundColor: percentage >= 100 ? 'var(--blush-pink)' : 
                                     percentage >= 75 ? 'var(--muted-gold)' : 
                                     'var(--sage-green)' 
                    }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </motion.div>
  );
}
