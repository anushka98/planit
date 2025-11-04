"use client";

import { useTheme } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Budget } from "@/components/Budget";

export default function BudgetPage() {
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab="budget" onTabChange={() => {}} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        <main className="flex-1 overflow-y-auto">
          <Budget />
        </main>
      </div>
    </div>
  );
}

