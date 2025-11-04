"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Users, CheckCircle2, Clock, DollarSign } from "lucide-react";
import { Badge } from "./ui/badge";

// Dynamically import chart component to avoid SSR issues
const BudgetPieChart = dynamic(
  () => import("./charts/BudgetPieChart").then((mod) => mod.BudgetPieChart),
  { 
    ssr: false,
    loading: () => <div className="h-64 flex items-center justify-center text-muted-foreground">Loading chart...</div>
  }
);

const statsData = [
  { 
    title: "Total Guests", 
    value: "250", 
    icon: Users, 
    color: "var(--sage-green)",
    bg: "var(--light-sage)"
  },
  { 
    title: "Confirmed RSVPs", 
    value: "185", 
    icon: CheckCircle2, 
    color: "var(--blush-pink)",
    bg: "var(--light-blush)"
  },
  { 
    title: "Tasks Remaining", 
    value: "12", 
    icon: Clock, 
    color: "var(--muted-gold)",
    bg: "var(--light-gold)"
  },
  { 
    title: "Budget Spent", 
    value: "$45,200", 
    icon: DollarSign, 
    color: "#a8c0d4",
    bg: "#e8f0f7"
  },
];

const budgetData = [
  { name: "Venue", value: 15000, color: "var(--sage-green)" },
  { name: "Catering", value: 12000, color: "var(--blush-pink)" },
  { name: "Decoration", value: 8000, color: "var(--muted-gold)" },
  { name: "Entertainment", value: 6500, color: "#a8c0d4" },
  { name: "Other", value: 3700, color: "#c4a8d4" },
];

const todaysTasks = [
  { title: "Confirm final headcount with caterer", priority: "high", assignee: "Sarah J." },
  { title: "Order centerpiece flowers", priority: "medium", assignee: "Mike R." },
  { title: "Send venue layout to decorator", priority: "high", assignee: "Emma L." },
  { title: "Review music playlist", priority: "low", assignee: "Chris P." },
  { title: "Finalize seating chart", priority: "medium", assignee: "Sarah J." },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

export function Dashboard() {
  const daysUntilEvent = 41;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-8 space-y-8"
    >
      {/* Countdown Card */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-br from-[var(--sage-green)] to-[var(--muted-gold)] text-white border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <h2 className="text-5xl mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              {daysUntilEvent}
            </h2>
            <p className="text-white/90">Days Until Your Special Day</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.title} variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                      <h3 className="text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>
                        {stat.value}
                      </h3>
                    </div>
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: stat.bg }}
                    >
                      <Icon className="w-6 h-6" strokeWidth={1.5} style={{ color: stat.color }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Budget Overview & Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Chart */}
        <motion.div variants={itemVariants}>
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Budget Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <BudgetPieChart data={budgetData} />
              <div className="grid grid-cols-2 gap-2 mt-4">
                {budgetData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Tasks */}
        <motion.div variants={itemVariants}>
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Today's Tasks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {todaysTasks.map((task, index) => (
                <motion.div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                  whileHover={{ x: 4 }}
                >
                  <div className="w-5 h-5 mt-0.5 rounded border-2 border-[var(--sage-green)] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{task.assignee}</span>
                      <Badge 
                        variant="outline" 
                        className="text-xs"
                        style={{
                          borderColor: task.priority === 'high' 
                            ? 'var(--blush-pink)' 
                            : task.priority === 'medium' 
                            ? 'var(--muted-gold)' 
                            : 'var(--sage-green)',
                          color: task.priority === 'high' 
                            ? 'var(--blush-pink)' 
                            : task.priority === 'medium' 
                            ? 'var(--muted-gold)' 
                            : 'var(--sage-green)'
                        }}
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
