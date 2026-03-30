"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const menuItems = [
  { name: "Dashboard", href: "/", icon: "🏠" },
  { name: "Habits", href: "/habits", icon: "✅" },
  { name: "Statistics", href: "/statistics", icon: "📊" },
  { name: "Goals", href: "/goals", icon: "🎯" },
  { name: "Profile", href: "/profile", icon: "👤" },
  { name: "Settings", href: "/settings", icon: "⚙️" },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="w-10 h-10 p-0 glass-dark"
        >
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            {isOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </Button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-72 min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-r border-border transform transition-transform duration-300 ease-in-out",
          "lg:transform-none",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
      <div className="p-6 flex flex-col h-full">
        {/* LOGO */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">Smart Habit</h1>
              <p className="text-xs text-muted-foreground">Habit Tracker</p>
            </div>
          </div>
        </div>

        {/* MENU */}
        <nav className="flex-1">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="lg"
                    onClick={() => {
                      router.push(item.href);
                      closeSidebar();
                    }}
                    className={cn(
                      "w-full justify-start gap-3 h-12 px-4",
                      isActive 
                        ? "bg-primary/20 text-primary border border-primary/30 shadow-glow" 
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* BOTTOM SECTION */}
        <div className="mt-auto pt-6 border-t border-border">
          <div className="glass rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-warning/20 flex items-center justify-center">
                <span className="text-warning text-sm">💡</span>
              </div>
              <div className="flex-1">
                <p className="text-white font-medium text-sm">Pro Tip</p>
                <p className="text-muted-foreground text-xs">
                  Stay consistent for 21 days to build a lasting habit!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
