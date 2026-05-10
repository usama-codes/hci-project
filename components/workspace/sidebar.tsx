"use client";

import { useEffect, useState } from "react";
import { useWorkspaceStore } from "@/lib/workspace-store";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Calendar,
  BarChart3,
  GraduationCap,
  Sun,
  Moon,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  {
    id: "dashboard" as const,
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview & quick access",
  },
  {
    id: "notes" as const,
    label: "Notes",
    icon: FileText,
    description: "Quick note-taking",
  },
  {
    id: "tasks" as const,
    label: "Tasks",
    icon: CheckSquare,
    description: "Kanban task board",
  },
  {
    id: "timetable" as const,
    label: "Timetable",
    icon: Calendar,
    description: "Weekly schedule",
  },
  {
    id: "analytics" as const,
    label: "Analytics",
    icon: BarChart3,
    description: "Productivity insights",
  },
];

export function WorkspaceSidebar() {
  const { activeSection, setActiveSection, userName } = useWorkspaceStore();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const initials = userName
    ? userName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : null;

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className="fixed left-0 top-0 h-full w-16 lg:w-56 bg-sidebar border-r border-sidebar-border flex flex-col z-50"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-4 border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="hidden lg:block text-lg font-semibold text-sidebar-foreground">
              StudyFlow
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 p-2 space-y-1 overflow-y-auto"
          aria-label="Primary"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setActiveSection(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                      "hover:bg-sidebar-accent focus:outline-none focus:ring-2 focus:ring-sidebar-ring",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground",
                    )}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.description}
                  >
                    <item.icon
                      className="w-5 h-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="hidden lg:block text-sm font-medium">
                      {item.label}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="lg:hidden">
                  <p className="font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* Footer: user + theme toggle */}
        <div className="p-3 border-t border-sidebar-border space-y-2 shrink-0">
          {/* User avatar / name */}
          {initials && (
            <div className="flex items-center gap-2 px-1">
              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-primary-foreground">
                  {initials}
                </span>
              </div>
              <span className="hidden lg:block text-xs text-sidebar-foreground/70 truncate">
                {userName}
              </span>
            </div>
          )}

          {/* Theme toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200",
                  "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent",
                  "focus:outline-none focus:ring-2 focus:ring-sidebar-ring",
                )}
                aria-label={
                  mounted && resolvedTheme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden lg:block text-xs">
                  {mounted && resolvedTheme === "dark"
                    ? "Light mode"
                    : "Dark mode"}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="lg:hidden">
              <p>
                {mounted && resolvedTheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"}
              </p>
            </TooltipContent>
          </Tooltip>

          {/* Keyboard shortcuts hint */}
          <p className="text-[10px] text-sidebar-foreground/40 text-center hidden lg:block">
            Press{" "}
            <kbd className="px-1 py-0.5 bg-sidebar-accent rounded font-mono">
              1–5
            </kbd>{" "}
            to navigate
          </p>
        </div>
      </aside>
    </TooltipProvider>
  );
}
