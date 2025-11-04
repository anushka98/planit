"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Dashboard } from "@/components/Dashboard";

export default function HomePage() {
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab="dashboard" onTabChange={() => {}} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        <main className="flex-1 overflow-y-auto">
          <Dashboard />
        </main>
      </div>
    </div>
  );
}
