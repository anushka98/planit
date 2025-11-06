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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Pencil, Trash2 } from "lucide-react";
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
import { getTasksForEvent, addTask, updateTaskStatus, updateTask, deleteTask } from "@/app/actions/task-actions";

interface Task {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  due_date?: string;
  status: string;
  priority: string;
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

export default function EventTasksPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [event, setEvent] = useState<Event | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch all data in parallel for better performance
    const [eventResult, tasksResult] = await Promise.all([
      getEventById(eventId),
      getTasksForEvent(eventId)
    ]);

    // Process event data
    if (eventResult.success && eventResult.event) {
      setEvent(eventResult.event as Event);
    }

    // Process tasks data
    if (tasksResult.success && tasksResult.tasks) {
      setTasks(tasksResult.tasks as Task[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("eventId", eventId);

    const result = await addTask(formData);
    if (result.success) {
      setIsDialogOpen(false);
      fetchData();
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    await updateTaskStatus(taskId, newStatus);
    fetchData();
  };

  const handleEditTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedTask) return;

    const formData = new FormData(e.currentTarget);
    const result = await updateTask(selectedTask.id, formData);
    
    if (result.success) {
      setIsEditDialogOpen(false);
      setSelectedTask(null);
      fetchData();
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;

    const result = await deleteTask(selectedTask.id);
    
    if (result.success) {
      setIsDeleteDialogOpen(false);
      setSelectedTask(null);
      fetchData();
    }
  };

  const openEditDialog = (task: Task) => {
    setSelectedTask(task);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (task: Task) => {
    setSelectedTask(task);
    setIsDeleteDialogOpen(true);
  };

  const filteredTasks = filterStatus === "all"
    ? tasks
    : tasks.filter(task => task.status === filterStatus);

  const getStatusBadge = (status: string) => {
    const styles = {
      'todo': { bg: "var(--light-gold)", color: "var(--muted-gold)" },
      'in-progress': { bg: "var(--light-sage)", color: "var(--sage-green)" },
      'completed': { bg: "var(--sage-green)/20", color: "var(--sage-green)" }
    };
    const style = styles[status as keyof typeof styles] || styles.todo;
    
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

  const getPriorityBadge = (priority: string) => {
    const styles = {
      'low': { bg: "#e3f2fd", color: "#1976d2" },
      'medium': { bg: "var(--light-gold)", color: "var(--muted-gold)" },
      'high': { bg: "var(--light-blush)", color: "var(--blush-pink)" }
    };
    const style = styles[priority as keyof typeof styles] || styles.medium;
    
    return (
      <Badge 
        variant="outline" 
        style={{ 
          backgroundColor: style.bg, 
          borderColor: style.color, 
          color: style.color 
        }}
      >
        {priority}
      </Badge>
    );
  };

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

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
                  Tasks
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage your event to-do list
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-sage-green hover:bg-sage-green/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Task
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Task</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddTask} className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input id="title" name="title" required />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" name="description" rows={3} />
                    </div>
                    <div>
                      <Label htmlFor="assignee">Assignee</Label>
                      <Input id="assignee" name="assignee" />
                    </div>
                    <div>
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input id="dueDate" name="dueDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select name="status" defaultValue="todo">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">To Do</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select name="priority" defaultValue="medium">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-sage-green hover:bg-sage-green/90">
                        Add Task
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-xs text-muted-foreground">Total Tasks</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-muted-gold">{stats.todo}</div>
                  <p className="text-xs text-muted-foreground">To Do</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-sage-green">{stats.inProgress}</div>
                  <p className="text-xs text-muted-foreground">In Progress</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-sage-green">{stats.completed}</div>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </CardContent>
              </Card>
            </div>

            {/* Filter */}
            <div className="flex gap-2">
              <Button
                variant={filterStatus === "all" ? "default" : "outline"}
                onClick={() => setFilterStatus("all")}
                size="sm"
              >
                All
              </Button>
              <Button
                variant={filterStatus === "todo" ? "default" : "outline"}
                onClick={() => setFilterStatus("todo")}
                size="sm"
              >
                To Do
              </Button>
              <Button
                variant={filterStatus === "in-progress" ? "default" : "outline"}
                onClick={() => setFilterStatus("in-progress")}
                size="sm"
              >
                In Progress
              </Button>
              <Button
                variant={filterStatus === "completed" ? "default" : "outline"}
                onClick={() => setFilterStatus("completed")}
                size="sm"
              >
                Completed
              </Button>
            </div>

            {/* Tasks List */}
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
              </div>
            ) : filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12 text-muted-foreground">
                  No tasks found.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredTasks.map((task) => (
                  <Card key={task.id}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-lg">{task.title}</h3>
                            {getPriorityBadge(task.priority)}
                          </div>
                          {task.description && (
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                          )}
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            {task.assignee && <span>👤 {task.assignee}</span>}
                            {task.due_date && <span>📅 {task.due_date}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Select
                            value={task.status}
                            onValueChange={(value) => handleStatusChange(task.id, value)}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="todo">To Do</SelectItem>
                              <SelectItem value="in-progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEditDialog(task)}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openDeleteDialog(task)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Edit Task Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <form onSubmit={handleEditTask} className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title *</Label>
                <Input 
                  id="edit-title" 
                  name="title" 
                  defaultValue={selectedTask.title}
                  required 
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea 
                  id="edit-description" 
                  name="description" 
                  rows={3}
                  defaultValue={selectedTask.description || ''}
                />
              </div>
              <div>
                <Label htmlFor="edit-assignee">Assignee</Label>
                <Input 
                  id="edit-assignee" 
                  name="assignee"
                  defaultValue={selectedTask.assignee || ''}
                />
              </div>
              <div>
                <Label htmlFor="edit-dueDate">Due Date</Label>
                <Input 
                  id="edit-dueDate" 
                  name="dueDate" 
                  type="date"
                  defaultValue={selectedTask.due_date || ''}
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select name="status" defaultValue={selectedTask.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">To Do</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-priority">Priority</Label>
                <Select name="priority" defaultValue={selectedTask.priority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)} 
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-sage-green hover:bg-sage-green/90"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Task Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{selectedTask?.title}" from the task list. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTask}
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

