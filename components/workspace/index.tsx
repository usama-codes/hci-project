"use client"

import { useEffect } from "react"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSidebar } from "./sidebar"
import { Dashboard } from "./dashboard"
import { Notes } from "./notes"
import { TaskBoard } from "./task-board"
import { Timetable } from "./timetable"
import { Analytics } from "./analytics"
import { ScrollArea } from "@/components/ui/scroll-area"

export function Workspace() {
  const { activeSection, setActiveSection } = useWorkspaceStore()

  // Keyboard navigation - Gulf of execution / fluid navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if not typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      const keyMap: Record<string, typeof activeSection> = {
        "1": "dashboard",
        "2": "notes",
        "3": "tasks",
        "4": "timetable",
        "5": "analytics",
      }

      if (keyMap[e.key]) {
        e.preventDefault()
        setActiveSection(keyMap[e.key])
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [setActiveSection])

  // Request notification permission for pomodoro timer
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission()
      }
    }
  }, [])

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />
      case "notes":
        return <Notes />
      case "tasks":
        return <TaskBoard />
      case "timetable":
        return <Timetable />
      case "analytics":
        return <Analytics />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <WorkspaceSidebar />
      
      {/* Main content area with proper spacing for sidebar */}
      <main className="flex-1 ml-16 lg:ml-56">
        <ScrollArea className="h-screen">
          <div className="p-6 lg:p-8 max-w-7xl mx-auto">
            {/* Breadcrumb - Fluid navigation principle */}
            <nav 
              className="mb-6 text-sm text-muted-foreground"
              aria-label="Breadcrumb"
            >
              <ol className="flex items-center gap-2">
                <li>
                  <span className="text-foreground font-medium">StudyFlow</span>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <span className="capitalize text-primary">{activeSection}</span>
                </li>
              </ol>
            </nav>

            {/* Content with smooth transitions - Feedback principle */}
            <div 
              className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300"
              key={activeSection}
            >
              {renderContent()}
            </div>
          </div>
        </ScrollArea>
      </main>
    </div>
  )
}
