"use client"

import { useState, useEffect, useCallback } from "react"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Pause, RotateCcw, Coffee, Brain, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

type TimerMode = "focus" | "shortBreak" | "longBreak"

const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
}

const MODE_LABELS: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

// r=44 → circumference = 2π×44 ≈ 276.46
const CIRCUMFERENCE = 276.46

export function PomodoroTimer({ compact = false }: { compact?: boolean }) {
  const { addPomodoroSession, pomodoroSessions, dailyGoal } = useWorkspaceStore()
  const [mode, setMode] = useState<TimerMode>("focus")
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATIONS.focus)
  const [isRunning, setIsRunning] = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = (TIMER_DURATIONS[mode] - timeLeft) / TIMER_DURATIONS[mode]
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  // Sessions completed today (for daily goal display)
  const today = new Date().toISOString().split("T")[0]
  const todaySessions = pomodoroSessions.filter((s) => s.date === today).length

  const handleComplete = useCallback(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      new Notification(mode === "focus" ? "Focus session complete!" : "Break is over!", {
        body: mode === "focus" ? "Time for a break." : "Ready to focus again?",
      })
    }

    if (mode === "focus") {
      addPomodoroSession({ date: new Date().toISOString().split("T")[0], duration: 25, completed: true })
      const newCount = sessionsCompleted + 1
      setSessionsCompleted(newCount)
      toast.success(`Session ${newCount} complete! Time for a break.`, { icon: "🍅" })
      if (newCount % 4 === 0) {
        setMode("longBreak")
        setTimeLeft(TIMER_DURATIONS.longBreak)
      } else {
        setMode("shortBreak")
        setTimeLeft(TIMER_DURATIONS.shortBreak)
      }
    } else {
      toast("Break over — let's focus!", { icon: "🧠" })
      setMode("focus")
      setTimeLeft(TIMER_DURATIONS.focus)
    }
    setIsRunning(false)
  }, [mode, sessionsCompleted, addPomodoroSession])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    } else if (timeLeft === 0) {
      handleComplete()
    }
    return () => { if (interval) clearInterval(interval) }
  }, [isRunning, timeLeft, handleComplete])

  // Update page title when timer is running — Gulf of Evaluation
  useEffect(() => {
    if (isRunning) {
      document.title = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} — StudyFlow`
    } else {
      document.title = "StudyFlow - Student Productivity Workspace"
    }
    return () => { document.title = "StudyFlow - Student Productivity Workspace" }
  }, [isRunning, minutes, seconds])

  const toggleTimer = () => setIsRunning(!isRunning)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(TIMER_DURATIONS[mode])
  }

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode)
    setTimeLeft(TIMER_DURATIONS[newMode])
    setIsRunning(false)
  }

  if (compact) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            {mode === "focus" ? (
              <Brain className="w-4 h-4 text-primary" />
            ) : (
              <Coffee className="w-4 h-4 text-accent" />
            )}
            {mode === "focus" ? "Focus Time" : "Break Time"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span
              className="text-3xl font-mono font-bold text-foreground tabular-nums"
              role="timer"
              aria-live="polite"
              aria-atomic="true"
            >
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant={isRunning ? "default" : "secondary"}
                onClick={toggleTimer}
                aria-label={isRunning ? "Pause timer" : "Start timer"}
                className="h-8 w-8"
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={resetTimer}
                aria-label="Reset timer"
                className="h-8 w-8"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
          {/* Linear progress bar */}
          <div className="h-1.5 bg-muted rounded-full overflow-hidden" aria-hidden="true">
            <div
              className={cn(
                "h-full transition-all duration-1000 ease-linear rounded-full",
                mode === "focus" ? "bg-primary" : "bg-accent"
              )}
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          {/* Daily goal dots */}
          <div className="flex items-center gap-1.5">
            <Target className="w-3 h-3 text-muted-foreground shrink-0" aria-hidden="true" />
            <div className="flex gap-1" aria-label={`${todaySessions} of ${dailyGoal} daily sessions`}>
              {Array.from({ length: dailyGoal }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "w-2 h-2 rounded-full",
                    i < todaySessions ? "bg-primary" : "bg-muted"
                  )}
                />
              ))}
            </div>
            <span className="text-[10px] text-muted-foreground ml-1">
              {todaySessions}/{dailyGoal} today
            </span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {mode === "focus" ? (
            <Brain className="w-5 h-5 text-primary" />
          ) : (
            <Coffee className="w-5 h-5 text-accent" />
          )}
          Pomodoro Timer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mode switcher — Direct manipulation & Consistency */}
        <div className="flex gap-2" role="tablist" aria-label="Timer mode">
          {(["focus", "shortBreak", "longBreak"] as TimerMode[]).map((m) => (
            <Button
              key={m}
              variant={mode === m ? "default" : "secondary"}
              size="sm"
              onClick={() => switchMode(m)}
              role="tab"
              aria-selected={mode === m}
              className="flex-1 text-xs"
            >
              {MODE_LABELS[m]}
            </Button>
          ))}
        </div>

        {/* Circular timer — Gulf of Evaluation: clear visual state */}
        <div className="flex items-center justify-center py-2">
          <div className="relative w-48 h-48">
            {/* SVG ring sits in a fixed-size box */}
            <svg
              className="absolute inset-0 w-full h-full -rotate-90"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              {/* Track */}
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-muted/40"
              />
              {/* Progress */}
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={cn(
                  "transition-all duration-1000 ease-linear",
                  mode === "focus" ? "text-primary" : "text-accent"
                )}
              />
            </svg>
            {/* Timer text centered absolutely inside the ring */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <div
                className="text-4xl font-mono font-bold text-foreground tabular-nums leading-none"
                role="timer"
                aria-live="polite"
                aria-atomic="true"
              >
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </div>
              <div className={cn(
                "text-xs font-medium",
                mode === "focus" ? "text-primary" : "text-accent"
              )}>
                {MODE_LABELS[mode]}
              </div>
            </div>
          </div>
        </div>

        {/* Controls — Affordance: buttons look and feel clickable */}
        <div className="flex justify-center gap-3">
          <Button
            size="lg"
            variant={isRunning ? "secondary" : "default"}
            onClick={toggleTimer}
            className="w-36"
            aria-label={isRunning ? "Pause timer" : "Start timer"}
          >
            {isRunning ? (
              <><Pause className="w-5 h-5 mr-2" />Pause</>
            ) : (
              <><Play className="w-5 h-5 mr-2" />Start</>
            )}
          </Button>
          <Button size="lg" variant="outline" onClick={resetTimer} aria-label="Reset timer">
            <RotateCcw className="w-5 h-5" />
          </Button>
        </div>

        {/* Daily goal progress — Recognition over recall */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Daily goal
            </span>
            <span className="font-semibold text-foreground">
              {todaySessions} / {dailyGoal}
            </span>
          </div>
          <div className="flex gap-1.5" aria-label={`${todaySessions} of ${dailyGoal} sessions completed today`}>
            {Array.from({ length: dailyGoal }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "flex-1 h-2 rounded-full transition-all duration-500",
                  i < todaySessions
                    ? mode === "focus" ? "bg-primary" : "bg-accent"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Sessions today: <span className="font-semibold text-foreground">{sessionsCompleted} this session</span>
            {todaySessions >= dailyGoal && (
              <span className="ml-2 text-success font-medium">Goal reached! 🎉</span>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
