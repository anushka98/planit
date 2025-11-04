"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Plus, Calendar, User } from "lucide-react";

interface Task {
  id: number;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  status: "todo" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
}

const initialTasks: Task[] = [
  {
    id: 1,
    title: "Finalize Venue Contract",
    description: "Review and sign the final venue agreement",
    assignee: "Sarah Johnson",
    dueDate: "Nov 8, 2025",
    status: "completed",
    priority: "high"
  },
  {
    id: 2,
    title: "Book Photographer",
    description: "Confirm availability and secure deposit",
    assignee: "Michael Chen",
    dueDate: "Nov 12, 2025",
    status: "in-progress",
    priority: "high"
  },
  {
    id: 3,
    title: "Send Invitations",
    description: "Mail physical invitations to all guests",
    assignee: "Emily Rodriguez",
    dueDate: "Nov 15, 2025",
    status: "in-progress",
    priority: "medium"
  },
  {
    id: 4,
    title: "Order Floral Arrangements",
    description: "Confirm centerpiece and ceremony flowers",
    assignee: "Sarah Johnson",
    dueDate: "Nov 20, 2025",
    status: "todo",
    priority: "medium"
  },
  {
    id: 5,
    title: "Create Seating Chart",
    description: "Organize guest seating based on RSVPs",
    assignee: "David Thompson",
    dueDate: "Dec 1, 2025",
    status: "todo",
    priority: "high"
  },
  {
    id: 6,
    title: "Finalize Menu Selection",
    description: "Choose appetizers, entrees, and desserts",
    assignee: "Jessica Martinez",
    dueDate: "Nov 18, 2025",
    status: "todo",
    priority: "high"
  },
  {
    id: 7,
    title: "Book Transportation",
    description: "Arrange shuttle service for guests",
    assignee: "Christopher Lee",
    dueDate: "Nov 25, 2025",
    status: "todo",
    priority: "low"
  },
  {
    id: 8,
    title: "Prepare Favors",
    description: "Assemble and package guest favors",
    assignee: "Amanda Wilson",
    dueDate: "Dec 5, 2025",
    status: "todo",
    priority: "low"
  },
];

const statusColors = {
  "todo": { bg: "var(--light-gold)", color: "var(--muted-gold)", label: "To Do" },
  "in-progress": { bg: "var(--light-sage)", color: "var(--sage-green)", label: "In Progress" },
  "completed": { bg: "#e8f0f7", color: "#a8c0d4", label: "Completed" }
};

const priorityColors = {
  "low": { color: "var(--sage-green)", bg: "var(--light-sage)" },
  "medium": { color: "var(--muted-gold)", bg: "var(--light-gold)" },
  "high": { color: "var(--blush-pink)", bg: "var(--light-blush)" }
};

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState<"all" | Task["status"]>("all");

  const filteredTasks = filter === "all" 
    ? tasks 
    : tasks.filter(task => task.status === filter);

  const tasksByStatus = {
    todo: tasks.filter(t => t.status === "todo").length,
    "in-progress": tasks.filter(t => t.status === "in-progress").length,
    completed: tasks.filter(t => t.status === "completed").length
  };

  const toggleTaskStatus = (taskId: number) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const statuses: Task["status"][] = ["todo", "in-progress", "completed"];
        const currentIndex = statuses.indexOf(task.status);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];
        return { ...task, status: nextStatus };
      }
      return task;
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-6"
    >
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl mb-2" style={{ fontFamily: 'var(--font-serif)' }}>Tasks</h2>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{tasksByStatus.completed} completed</span>
            <span>•</span>
            <span>{tasksByStatus["in-progress"]} in progress</span>
            <span>•</span>
            <span>{tasksByStatus.todo} to do</span>
          </div>
        </div>
        <Button className="rounded-xl gap-2" style={{ backgroundColor: 'var(--sage-green)' }}>
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          Add Task
        </Button>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2">
        {["all", "todo", "in-progress", "completed"].map((status) => (
          <Button
            key={status}
            variant={filter === status ? "default" : "outline"}
            onClick={() => setFilter(status as typeof filter)}
            className="rounded-xl capitalize"
            style={filter === status ? { backgroundColor: 'var(--sage-green)' } : {}}
          >
            {status === "in-progress" ? "In Progress" : status}
          </Button>
        ))}
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card 
              className="border shadow-sm hover:shadow-md transition-all cursor-pointer h-full"
              onClick={() => toggleTaskStatus(task.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg" style={{ fontFamily: 'var(--font-serif)' }}>
                    {task.title}
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="text-xs capitalize flex-shrink-0"
                    style={{
                      backgroundColor: priorityColors[task.priority].bg,
                      borderColor: priorityColors[task.priority].color,
                      color: priorityColors[task.priority].color
                    }}
                  >
                    {task.priority}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{task.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4" strokeWidth={1.5} />
                    <span>{task.assignee}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                    <span>{task.dueDate}</span>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="text-xs"
                  style={{
                    backgroundColor: statusColors[task.status].bg,
                    borderColor: statusColors[task.status].color,
                    color: statusColors[task.status].color
                  }}
                >
                  {statusColors[task.status].label}
                </Badge>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
