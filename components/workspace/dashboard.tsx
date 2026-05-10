"use client"

import { useWorkspaceStore } from "@/lib/workspace-store"
import { PomodoroTimer } from "./pomodoro-timer"
import { TaskBoard } from "./task-board"
import { Notes } from "./notes"
import { Timetable } from "./timetable"
import { Analytics } from "./analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, BookOpen, Target, Clock, Pencil, Check, X, Flame } from "lucide-react"
import { useState, useRef } from "react"
import { cn } from "@/lib/utils"

export function Dashboard() {
  const { tasks, pomodoroSessions, notes, userName, setUserName, dailyGoal, setDailyGoal } = useWorkspaceStore()
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState("")
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalDraft, setGoalDraft] = useState(dailyGoal)
  const nameInputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().split("T")[0]
  const activeTasks = tasks.filter((t) => t.status !== "done").length
  const todaySessions = pomodoroSessions.filter((s) => s.date === today).length
  const goalPercent = Math.min((todaySessions / dailyGoal) * 100, 100)

  const greetingTime = () => {
    const h = new Date().getHours()
    if (h < 12) return "Good morning"
    if (h < 17) return "Good afternoon"
    return "Good evening"
  }

  const handleStartEdit = () => {
    setNameDraft(userName)
    setEditingName(true)
    setTimeout(() => nameInputRef.current?.select(), 0)
  }

  const handleSaveName = () => {
    setUserName(nameDraft.trim())
    setEditingName(false)
  }

  const handleCancelName = () => {
    setEditingName(false)
  }

  const handleSaveGoal = () => {
    const val = Math.max(1, Math.min(12, goalDraft))
    setDailyGoal(val)
    setEditingGoal(false)
  }

  return (
    <div className="space-y-6">
      {/* Welcome header — Personalization (PACT: People) */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-1">
          {/* Greeting with inline name edit — Direct manipulation */}
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2 flex-wrap">
            {editingName ? (
              <span className="flex items-center gap-2">
                <Input
                  ref={nameInputRef}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveName()
                    if (e.key === "Escape") handleCancelName()
                  }}
                  placeholder="Your name"
                  className="h-9 text-xl font-bold w-40 inline-block"
                  autoFocus
                  aria-label="Enter your name"
                />
                <Button size="icon" className="h-7 w-7" onClick={handleSaveName} aria-label="Save name">
                  <Check className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleCancelName} aria-label="Cancel">
                  <X className="w-3.5 h-3.5" />
                </Button>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                {greetingTime()}{userName ? `, ${userName}` : ""}
                <button
                  onClick={handleStartEdit}
                  className="text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                  aria-label={userName ? "Edit your name" : "Set your name"}
                  title={userName ? "Edit name" : "Set your name"}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
              </span>
            )}
          </h1>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long", year: "numeric", month: "long", day: "numeric",
            })}
          </p>
          {!userName && !editingName && (
            <button
              onClick={handleStartEdit}
              className="text-xs text-primary hover:underline"
            >
              Set your name for a personalized experience
            </button>
          )}
        </div>

        {/* Quick stats — Visibility principle */}
        <div className="flex gap-3 flex-wrap">
          <QuickStat icon={Target} label="Active Tasks" value={activeTasks} color="text-primary" />
          <QuickStat icon={Clock} label="Focus Today" value={`${todaySessions * 25}m`} color="text-accent" />
          <QuickStat icon={BookOpen} label="Notes" value={notes.length} color="text-chart-3" />
        </div>
      </div>

      {/* Daily goal progress bar — Feedback principle: always visible progress */}
      <Card className="bg-card border-border">
        <CardContent className="py-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm shrink-0">
              <Flame className="w-4 h-4 text-chart-4" aria-hidden="true" />
              <span className="font-medium text-foreground">Daily Goal</span>
            </div>
            <div className="flex-1">
              <div
                className="h-2 bg-muted rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={todaySessions}
                aria-valuemin={0}
                aria-valuemax={dailyGoal}
                aria-label={`${todaySessions} of ${dailyGoal} focus sessions completed today`}
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    goalPercent >= 100 ? "bg-success" : "bg-primary"
                  )}
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </div>
            <div className="text-sm text-muted-foreground shrink-0 flex items-center gap-1.5">
              <span className="font-semibold text-foreground">{todaySessions}</span>
              <span>/</span>
              {editingGoal ? (
                <span className="flex items-center gap-1">
                  <Input
                    type="number"
                    min={1}
                    max={12}
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(parseInt(e.target.value) || 1)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveGoal()
                      if (e.key === "Escape") setEditingGoal(false)
                    }}
                    onBlur={handleSaveGoal}
                    className="h-6 w-12 text-xs p-1 text-center"
                    autoFocus
                    aria-label="Daily goal sessions"
                  />
                  <span>sessions</span>
                </span>
              ) : (
                <button
                  onClick={() => { setGoalDraft(dailyGoal); setEditingGoal(true) }}
                  className="hover:text-primary transition-colors"
                  aria-label={`Edit daily goal, currently ${dailyGoal} sessions`}
                  title="Click to edit goal"
                >
                  {dailyGoal} sessions
                </button>
              )}
              {goalPercent >= 100 && (
                <span className="text-success font-medium ml-1">🎉 Done!</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main dashboard grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: primary focus tools */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PomodoroTimer compact />
            <Timetable compact />
          </div>
          <TaskBoard compact />
        </div>

        {/* Right: secondary info */}
        <div className="space-y-6">
          <Analytics compact />
          <Notes compact />

          {/* Study tip — Human information processing */}
          <Card className="bg-linear-to-br from-primary/5 via-card to-accent/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Study Tip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The Pomodoro Technique reduces cognitive load by breaking work into focused intervals.
                Regular breaks improve retention and prevent mental fatigue.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Keyboard shortcuts — Reduce memory load (Shneiderman Rule 8) */}
      <Card className="bg-secondary/30 border-border">
        <CardContent className="py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Keyboard shortcuts:</span>
            {[
              { key: "1", label: "Dashboard" },
              { key: "2", label: "Notes" },
              { key: "3", label: "Tasks" },
              { key: "4", label: "Timetable" },
              { key: "5", label: "Analytics" },
            ].map(({ key, label }) => (
              <span key={key}>
                <kbd className="px-1.5 py-0.5 bg-background rounded border border-border font-mono">{key}</kbd>{" "}
                {label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function QuickStat({
  icon: Icon, label, value, color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-card border border-border">
      <Icon className={cn("w-5 h-5 shrink-0", color)} aria-hidden="true" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-bold text-foreground">{value}</p>
      </div>
    </div>
  )
}
