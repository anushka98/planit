"use client";

import { Moon, Sun, Calendar, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export function Header({ darkMode, onToggleDarkMode }: HeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-16 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-8"
    >
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="w-4 h-4" strokeWidth={1.5} />
          <span className="text-sm">December 15, 2025</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4" strokeWidth={1.5} />
          <span className="text-sm">Grand Ballroom, NYC</span>
        </div>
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
