"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Settings } from "@/components/Settings";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar 
        activeTab="settings" 
        onTabChange={() => {}} 
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          <Settings darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        </main>
      </div>
    </div>
  );
}

