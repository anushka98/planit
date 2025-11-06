"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { EventSidebar } from "@/components/EventSidebar";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, MapPin, Clock, Users, CheckSquare, Briefcase, DollarSign, Loader2, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getEventById } from "@/app/actions/event-actions";
import { getGuestsForEvent } from "@/app/actions/guest-actions";
import { getTasksForEvent } from "@/app/actions/task-actions";
import { getBudgetLinesForEvent } from "@/app/actions/budget-actions";
import { getVendorsForEvent } from "@/app/actions/vendor-actions";
import { BudgetLine } from "@/lib/types";
import { formatDate, calculateDaysUntil } from "@/lib/utils";

// Dynamically import chart components
const BudgetPieChart = dynamic(
  () => import("@/components/charts/BudgetPieChart").then((mod) => mod.BudgetPieChart),
  { 
    ssr: false,
    loading: () => <div className="h-48 flex items-center justify-center text-muted-foreground">Loading chart...</div>
  }
);

interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time?: string;
  venue?: string;
  description?: string;
}

export default function EventDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalGuests: 0,
    confirmedGuests: 0,
    pendingGuests: 0,
    totalTasks: 0,
    completedTasks: 0,
    totalVendors: 0,
    paidVendors: 0,
    totalBudgeted: 0,
    totalSpent: 0,
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleDarkMode = useCallback(() => {
    setTheme(darkMode ? "light" : "dark");
  }, [darkMode, setTheme]);

  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);

      // Fetch all data in parallel for much better performance
      const [eventResult, guestsResult, tasksResult, vendorsResult, budgetResult] = await Promise.all([
        getEventById(eventId),
        getGuestsForEvent(eventId),
        getTasksForEvent(eventId),
        getVendorsForEvent(eventId),
        getBudgetLinesForEvent(eventId)
      ]);

      // Process event details
      if (eventResult.success && eventResult.event) {
        setEvent(eventResult.event as Event);
      }

      // Process guests for stats
      if (guestsResult.success && guestsResult.guests) {
        const confirmed = guestsResult.guests.filter((g: any) => g.rsvp === 'confirmed').length;
        const pending = guestsResult.guests.filter((g: any) => g.rsvp === 'pending').length;
        setStats(prev => ({
          ...prev,
          totalGuests: guestsResult.guests.length,
          confirmedGuests: confirmed,
          pendingGuests: pending,
        }));
      }

      // Process tasks for stats
      if (tasksResult.success && tasksResult.tasks) {
        const completed = tasksResult.tasks.filter((t: any) => t.status === 'completed').length;
        const upcoming = tasksResult.tasks.filter((t: any) => t.status !== 'completed').slice(0, 5);
        setUpcomingTasks(upcoming);
        setStats(prev => ({
          ...prev,
          totalTasks: tasksResult.tasks.length,
          completedTasks: completed,
        }));
      }

      // Process vendors for stats
      if (vendorsResult.success && vendorsResult.vendors) {
        const paid = vendorsResult.vendors.filter((v: any) => v.status === 'paid').length;
        setStats(prev => ({
          ...prev,
          totalVendors: vendorsResult.vendors.length,
          paidVendors: paid,
        }));
      }

      // Process budget for stats
      if (budgetResult.success && budgetResult.budgetLines) {
        setBudgetLines(budgetResult.budgetLines as BudgetLine[]);
        const totalBudgeted = budgetResult.budgetLines.reduce((sum: number, line: any) => sum + Number(line.budgeted), 0);
        const totalSpent = budgetResult.budgetLines.reduce((sum: number, line: any) => sum + Number(line.spent), 0);
        setStats(prev => ({
          ...prev,
          totalBudgeted,
          totalSpent,
        }));
      }

      setLoading(false);
    };

    if (eventId) {
      fetchEventData();
    }
  }, [eventId]);

  // Memoize calculated values to avoid recalculation on every render
  const remaining = useMemo(() => stats.totalBudgeted - stats.totalSpent, [stats.totalBudgeted, stats.totalSpent]);
  const percentageSpent = useMemo(() => stats.totalBudgeted > 0 ? (stats.totalSpent / stats.totalBudgeted) * 100 : 0, [stats.totalBudgeted, stats.totalSpent]);
  const guestConfirmationRate = useMemo(() => stats.totalGuests > 0 ? (stats.confirmedGuests / stats.totalGuests) * 100 : 0, [stats.totalGuests, stats.confirmedGuests]);
  const taskCompletionRate = useMemo(() => stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0, [stats.totalTasks, stats.completedTasks]);

  // Memoize chart data to avoid recreating array on every render
  const budgetChartData = useMemo(() => {
    const colors = ['#8B9D83', '#E8B4B8', '#9B87B8', '#F4A460', '#87CEEB'];
    return budgetLines.slice(0, 5).map((line, index) => ({
      name: line.category,
      value: Number(line.budgeted),
      color: colors[index % colors.length]
    }));
  }, [budgetLines]);

  // Memoize days until calculation (must be before conditional returns to follow Rules of Hooks)
  const daysUntil = useMemo(() => {
    if (!event?.date) return null;
    return calculateDaysUntil(event.date);
  }, [event?.date]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Event not found</h2>
          <p className="text-muted-foreground">The event you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <EventSidebar 
        eventId={eventId}
        eventName={event.name}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          eventDate={event.date}
          eventVenue={event.venue}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="max-w-7xl mx-auto space-y-6"
          >
            {/* Countdown Card */}
            {daysUntil !== null && daysUntil >= 0 && (
              <Card className="bg-gradient-to-br from-[var(--sage-green)] to-[var(--muted-gold)] text-white border-0 shadow-lg">
                <CardContent className="p-6 md:p-8 text-center">
                  <h2 className="text-4xl md:text-5xl mb-2 font-serif">
                    {daysUntil}
                  </h2>
                  <p className="text-white/90 text-sm md:text-base">
                    {daysUntil === 0 ? "Today is the big day!" : daysUntil === 1 ? "Day Until " + event.name : "Days Until " + event.name}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Event Info Banner */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
                      {event.name}
                    </h1>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(event.date, 'long')}</span>
                      </div>
                      {event.time && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{event.time}</span>
                        </div>
                      )}
                      {event.venue && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{event.venue}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge className="bg-sage-green hover:bg-sage-green/90 text-white w-fit">
                    {event.type}
                  </Badge>
                </div>
                {event.description && (
                  <p className="text-muted-foreground mt-4 text-sm">{event.description}</p>
                )}
              </CardContent>
            </Card>

            {/* Summary Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Guests Summary */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Guests</p>
                      <h3 className="text-3xl font-serif">{stats.totalGuests}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-sage-green/10">
                      <Users className="w-6 h-6 text-sage-green" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Confirmed</span>
                      <span className="font-medium">{stats.confirmedGuests}</span>
                    </div>
                    <Progress value={guestConfirmationRate} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">{guestConfirmationRate.toFixed(0)}% confirmed</p>
                  </div>
                </CardContent>
              </Card>

              {/* Tasks Summary */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Tasks</p>
                      <h3 className="text-3xl font-serif">{stats.totalTasks}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blush-pink/10">
                      <CheckSquare className="w-6 h-6 text-blush-pink" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Completed</span>
                      <span className="font-medium">{stats.completedTasks}</span>
                    </div>
                    <Progress value={taskCompletionRate} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">{taskCompletionRate.toFixed(0)}% complete</p>
                  </div>
                </CardContent>
              </Card>

              {/* Budget Summary */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Budget</p>
                      <h3 className="text-2xl font-serif">
                        ${stats.totalBudgeted.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-muted-gold/10">
                      <DollarSign className="w-6 h-6 text-muted-gold" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Spent</span>
                      <span className="font-medium">${stats.totalSpent.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <Progress value={percentageSpent} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">{percentageSpent.toFixed(0)}% of budget</p>
                  </div>
                </CardContent>
              </Card>

              {/* Vendors Summary */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Vendors</p>
                      <h3 className="text-3xl font-serif">{stats.totalVendors}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-between bg-purple-100 dark:bg-purple-950">
                      <Briefcase className="w-6 h-6 text-purple-600 dark:text-purple-400 mx-auto" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <TrendingUp className="w-3 h-3" />
                    <span>{stats.paidVendors} fully paid</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts and Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Budget Breakdown Chart */}
              {budgetChartData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif">Budget Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BudgetPieChart data={budgetChartData} />
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      {budgetChartData.map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-xs text-muted-foreground truncate">{item.name}</span>
                        </div>
                      ))}
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full mt-4"
                      onClick={() => router.push(`/events/${eventId}/budget`)}
                    >
                      View Full Budget
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Upcoming Tasks */}
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Upcoming Tasks</CardTitle>
                </CardHeader>
                <CardContent>
                  {upcomingTasks.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No pending tasks</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {upcomingTasks.map((task: any) => (
                        <div
                          key={task.id}
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                        >
                          <div className="w-5 h-5 mt-0.5 rounded border-2 border-sage-green flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{task.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              {task.assignee && (
                                <span className="text-xs text-muted-foreground">{task.assignee}</span>
                              )}
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${
                                  task.priority === 'high' 
                                    ? 'border-blush-pink text-blush-pink' 
                                    : task.priority === 'medium' 
                                    ? 'border-muted-gold text-muted-gold' 
                                    : 'border-sage-green text-sage-green'
                                }`}
                              >
                                {task.priority}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full mt-4"
                    onClick={() => router.push(`/events/${eventId}/tasks`)}
                  >
                    View All Tasks
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => router.push(`/events/${eventId}/guests`)}
                  >
                    <Users className="h-5 w-5 text-sage-green" />
                    <span className="text-sm font-medium">Manage Guests</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => router.push(`/events/${eventId}/tasks`)}
                  >
                    <CheckSquare className="h-5 w-5 text-sage-green" />
                    <span className="text-sm font-medium">View Tasks</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => router.push(`/events/${eventId}/vendors`)}
                  >
                    <Briefcase className="h-5 w-5 text-sage-green" />
                    <span className="text-sm font-medium">Manage Vendors</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => router.push(`/events/${eventId}/budget`)}
                  >
                    <DollarSign className="h-5 w-5 text-sage-green" />
                    <span className="text-sm font-medium">Track Budget</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

