"use client";

import { memo, useMemo } from "react";
import { Moon, Sun, Calendar, MapPin, Menu } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { formatDateForHeader } from "@/lib/utils";

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onMenuClick?: () => void;
  eventDate?: string;
  eventVenue?: string;
}

function HeaderComponent({ darkMode, onToggleDarkMode, onMenuClick, eventDate, eventVenue }: HeaderProps) {
  // Memoize date formatting to avoid recalculation on every render
  const formattedDate = useMemo(() => formatDateForHeader(eventDate), [eventDate]);

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-4 lg:px-8"
    >
      <div className="flex items-center gap-4">
        {/* Hamburger menu button - visible only on mobile */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden rounded-full"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" strokeWidth={1.5} />
        </Button>

        {/* Only show date and venue if provided */}
        {(formattedDate || eventVenue) && (
          <div className="flex items-center gap-3 lg:gap-6">
            {formattedDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-sm hidden sm:inline">{formattedDate.long}</span>
                <span className="text-sm sm:hidden">{formattedDate.short}</span>
              </div>
            )}
            {eventVenue && (
              <div className="hidden md:flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" strokeWidth={1.5} />
                <span className="text-sm">{eventVenue}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleDarkMode}
        className="rounded-full"
      >
        <motion.div
          initial={false}
          animate={{ rotate: darkMode ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {darkMode ? (
            <Sun className="w-5 h-5" strokeWidth={1.5} />
          ) : (
            <Moon className="w-5 h-5" strokeWidth={1.5} />
          )}
        </motion.div>
      </Button>
    </motion.header>
  );
}

// Export memoized version to prevent unnecessary re-renders
export const Header = memo(HeaderComponent);
