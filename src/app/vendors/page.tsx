"use client";

import { useTheme } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Vendors } from "@/components/Vendors";

export default function VendorsPage() {
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab="vendors" onTabChange={() => {}} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        <main className="flex-1 overflow-y-auto">
          <Vendors />
        </main>
      </div>
    </div>
  );
}

