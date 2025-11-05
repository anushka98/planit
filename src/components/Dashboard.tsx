"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Users, Calendar, Loader2, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { getEvents } from "@/app/actions/event-actions";

interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  venue?: string;
  description?: string;
}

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
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      const result = await getEvents();
      if (result.success && result.events) {
        setEvents(result.events as Event[]);
      }
      setLoading(false);
    };

    fetchEvents();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const calculateDaysUntil = (dateString: string) => {
    try {
      const eventDate = new Date(dateString);
      const today = new Date();
      const diffTime = eventDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    } catch {
      return null;
    }
  };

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-4 md:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your events
          </p>
        </div>
        <Button 
          onClick={() => router.push('/events')}
          className="bg-sage-green hover:bg-sage-green/90 w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Event
        </Button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
        </div>
      )}

      {/* Empty State */}
      {!loading && events.length === 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No events yet</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Get started by creating your first event. Plan weddings, birthdays, corporate events, and more!
              </p>
              <Button 
                onClick={() => router.push('/events')}
                className="bg-sage-green hover:bg-sage-green/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Event
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Events Grid */}
      {!loading && events.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif font-semibold">Your Events</h2>
            <span className="text-sm text-muted-foreground">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const daysUntil = calculateDaysUntil(event.date);
              const isPast = daysUntil !== null && daysUntil < 0;

              return (
                <motion.div 
                  key={event.id} 
                  variants={itemVariants}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card 
                    className="border shadow-sm hover:shadow-lg transition-all cursor-pointer h-full"
                    onClick={() => router.push(`/events/${event.id}`)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="font-serif text-xl mb-2 truncate">
                            {event.name}
                          </CardTitle>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{formatDate(event.date)}</span>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                          event.type === 'Wedding' 
                            ? 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200'
                            : event.type === 'Birthday'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                        }`}>
                          {event.type}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {event.venue && (
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-muted-foreground truncate">{event.venue}</span>
                        </div>
                      )}
                      
                      {event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {event.description}
                        </p>
                      )}

                      {daysUntil !== null && (
                        <div className={`mt-4 pt-3 border-t ${
                          isPast ? 'border-muted' : 'border-sage-green/20'
                        }`}>
                          <div className="text-center">
                            {isPast ? (
                              <div className="text-sm text-muted-foreground">
                                Event has passed
                              </div>
                            ) : daysUntil === 0 ? (
                              <div>
                                <div className="text-2xl font-bold text-sage-green">Today!</div>
                                <div className="text-xs text-muted-foreground">Your event is today</div>
                              </div>
                            ) : (
                              <div>
                                <div className="text-2xl font-bold text-sage-green">{daysUntil}</div>
                                <div className="text-xs text-muted-foreground">
                                  {daysUntil === 1 ? 'day' : 'days'} until event
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </motion.div>
  );
}
