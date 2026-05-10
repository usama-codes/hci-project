"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Task {
  id: string
  title: string
  description?: string
  status: "todo" | "in-progress" | "done"
  priority: "low" | "medium" | "high"
  dueDate?: string
  createdAt: string
}

export interface Note {
  id: string
  title: string
  content: string
  color?: string
  createdAt: string
  updatedAt: string
}

export interface TimetableEvent {
  id: string
  title: string
  day: string
  startTime: string
  endTime: string
  color: string
}

export interface PomodoroSession {
  id: string
  date: string
  duration: number
  completed: boolean
}

interface WorkspaceState {
  // User
  userName: string
  setUserName: (name: string) => void
  dailyGoal: number
  setDailyGoal: (goal: number) => void

  // Tasks
  tasks: Task[]
  addTask: (task: Omit<Task, "id" | "createdAt">) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => Task | undefined
  moveTask: (id: string, status: Task["status"]) => void
  restoreTask: (task: Task) => void

  // Notes
  notes: Note[]
  activeNoteId: string | null
  addNote: () => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => Note | undefined
  setActiveNote: (id: string | null) => void
  restoreNote: (note: Note) => void

  // Timetable
  events: TimetableEvent[]
  addEvent: (event: Omit<TimetableEvent, "id">) => void
  updateEvent: (id: string, updates: Partial<TimetableEvent>) => void
  deleteEvent: (id: string) => void

  // Pomodoro
  pomodoroSessions: PomodoroSession[]
  addPomodoroSession: (session: Omit<PomodoroSession, "id">) => void
  totalFocusTime: number

  // Navigation
  activeSection: "dashboard" | "notes" | "tasks" | "timetable" | "analytics"
  setActiveSection: (section: WorkspaceState["activeSection"]) => void
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      // User
      userName: "",
      setUserName: (name) => set({ userName: name }),
      dailyGoal: 4,
      setDailyGoal: (goal) => set({ dailyGoal: goal }),

      // Tasks
      tasks: [
        { id: "1", title: "Complete HCI Assignment", status: "in-progress", priority: "high", dueDate: "2026-05-12", createdAt: new Date().toISOString() },
        { id: "2", title: "Read Chapter 5", description: "Focus on mental models and affordances", status: "todo", priority: "medium", dueDate: "2026-05-15", createdAt: new Date().toISOString() },
        { id: "3", title: "Submit Lab Report", status: "done", priority: "high", createdAt: new Date().toISOString() },
      ],
      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, { ...task, id: crypto.randomUUID(), createdAt: new Date().toISOString() }],
        })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
        return task
      },
      moveTask: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        })),
      restoreTask: (task) =>
        set((state) => ({ tasks: [task, ...state.tasks] })),

      // Notes
      notes: [
        { id: "1", title: "HCI Principles", content: "Norman's Design Principles:\n- Visibility\n- Feedback\n- Affordance\n- Constraints", color: "sky", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "2", title: "Study Plan", content: "Week 1: Mental Models\nWeek 2: PACT Analysis\nWeek 3: Interaction Styles", color: "emerald", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ],
      activeNoteId: null,
      addNote: () =>
        set((state) => {
          const newNote: Note = {
            id: crypto.randomUUID(),
            title: "Untitled Note",
            content: "",
            color: "default",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          return { notes: [...state.notes, newNote], activeNoteId: newNote.id }
        }),
      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        })),
      deleteNote: (id) => {
        const note = get().notes.find((n) => n.id === id)
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
          activeNoteId: state.activeNoteId === id ? null : state.activeNoteId,
        }))
        return note
      },
      setActiveNote: (id) => set({ activeNoteId: id }),
      restoreNote: (note) =>
        set((state) => ({
          notes: [note, ...state.notes],
          activeNoteId: note.id,
        })),

      // Timetable
      events: [
        { id: "1", title: "HCI Lecture", day: "Monday", startTime: "09:00", endTime: "10:30", color: "primary" },
        { id: "2", title: "Database Lab", day: "Tuesday", startTime: "14:00", endTime: "16:00", color: "accent" },
        { id: "3", title: "Study Group", day: "Wednesday", startTime: "15:00", endTime: "17:00", color: "chart-3" },
        { id: "4", title: "Project Meeting", day: "Thursday", startTime: "11:00", endTime: "12:00", color: "chart-4" },
        { id: "5", title: "Office Hours", day: "Friday", startTime: "10:00", endTime: "11:00", color: "chart-5" },
      ],
      addEvent: (event) =>
        set((state) => ({
          events: [...state.events, { ...event, id: crypto.randomUUID() }],
        })),
      updateEvent: (id, updates) =>
        set((state) => ({
          events: state.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        })),
      deleteEvent: (id) =>
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        })),

      // Pomodoro
      pomodoroSessions: [
        { id: "1", date: "2026-05-08", duration: 25, completed: true },
        { id: "2", date: "2026-05-08", duration: 25, completed: true },
        { id: "3", date: "2026-05-07", duration: 25, completed: true },
        { id: "4", date: "2026-05-07", duration: 25, completed: true },
        { id: "5", date: "2026-05-07", duration: 25, completed: true },
        { id: "6", date: "2026-05-06", duration: 25, completed: true },
        { id: "7", date: "2026-05-05", duration: 25, completed: true },
        { id: "8", date: "2026-05-05", duration: 25, completed: true },
      ],
      addPomodoroSession: (session) =>
        set((state) => ({
          pomodoroSessions: [...state.pomodoroSessions, { ...session, id: crypto.randomUUID() }],
        })),
      get totalFocusTime() {
        return get().pomodoroSessions.reduce((acc, s) => acc + s.duration, 0)
      },

      // Navigation
      activeSection: "dashboard",
      setActiveSection: (section) => set({ activeSection: section }),
    }),
    {
      name: "studyflow-workspace",
    }
  )
)
