"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  Briefcase, 
  DollarSign, 
  Settings,
  X
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

// Define menu items outside component to avoid recreation
const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { id: "guests", label: "Guests", icon: Users, href: "/guests" },
  { id: "tasks", label: "Tasks", icon: CheckSquare, href: "/tasks" },
  { id: "vendors", label: "Vendors", icon: Briefcase, href: "/vendors" },
  { id: "budget", label: "Budget", icon: DollarSign, href: "/budget" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

function SidebarComponent({ activeTab, isMobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  
  const sidebarContent = (
    <motion.aside
      initial={false}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-64 bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] h-screen flex flex-col relative z-50"
    >
      {/* Close button for mobile */}
      <button
        onClick={onMobileClose}
        className="lg:hidden absolute top-4 right-4 p-2 rounded-lg hover:bg-[var(--sidebar-accent)] transition-colors"
        aria-label="Close menu"
      >
        <X className="w-5 h-5" strokeWidth={1.5} />
      </button>

      {/* Logo */}
      <div className="p-8 border-b border-[var(--sidebar-border)]">
        <Link href="/" onClick={onMobileClose}>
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
            <Link key={item.id} href={item.href} onClick={onMobileClose}>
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

  return (
    <>
      {/* Desktop sidebar - always visible */}
      <div className="hidden lg:block">
        {sidebarContent}
      </div>

      {/* Mobile sidebar - with backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
            />
            {/* Sidebar */}
            <div className="lg:hidden fixed inset-y-0 left-0 z-50">
              {sidebarContent}
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// Export memoized version to prevent unnecessary re-renders
export const Sidebar = memo(SidebarComponent);
