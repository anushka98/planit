"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  Briefcase, 
  DollarSign, 
  Settings 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { id: "guests", label: "Guests", icon: Users, href: "/guests" },
  { id: "tasks", label: "Tasks", icon: CheckSquare, href: "/tasks" },
  { id: "vendors", label: "Vendors", icon: Briefcase, href: "/vendors" },
  { id: "budget", label: "Budget", icon: DollarSign, href: "/budget" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

export function Sidebar({ activeTab }: SidebarProps) {
  const pathname = usePathname();
  
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] h-screen flex flex-col"
    >
      {/* Logo */}
      <div className="p-8 border-b border-[var(--sidebar-border)]">
        <Link href="/">
          <h1 className="text-3xl cursor-pointer" style={{ fontFamily: 'var(--font-serif)' }}>
            PlanIt!
          </h1>
        </Link>
        <p className="text-xs text-muted-foreground mt-1">Plan every event, beautifully.</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || activeTab === item.id;
          
          return (
            <Link key={item.id} href={item.href}>
              <motion.div
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-[var(--sage-green)] text-white shadow-sm"
                    : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
                }`}
                whileHover={{ x: isActive ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );
}
