"use client"

import { useWorkspaceStore } from "@/lib/workspace-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Trash2, FileText, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useRef, useCallback } from "react"
import { toast } from "sonner"

// Note color system — visual organization (Norman's Visibility principle)
const NOTE_COLORS = {
  default: { dot: "bg-muted-foreground/50", border: "border-l-muted-foreground/30", label: "Default" },
  rose:    { dot: "bg-rose-400",    border: "border-l-rose-400",    label: "Rose"    },
  amber:   { dot: "bg-amber-400",   border: "border-l-amber-400",   label: "Amber"   },
  emerald: { dot: "bg-emerald-400", border: "border-l-emerald-400", label: "Emerald" },
  sky:     { dot: "bg-sky-400",     border: "border-l-sky-400",     label: "Sky"     },
  violet:  { dot: "bg-violet-400",  border: "border-l-violet-400",  label: "Violet"  },
} as const

type NoteColor = keyof typeof NOTE_COLORS

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export function Notes({ compact = false }: { compact?: boolean }) {
  const {
    notes, activeNoteId, addNote, updateNote, deleteNote,
    setActiveNote, restoreNote,
  } = useWorkspaceStore()

  const [searchQuery, setSearchQuery] = useState("")
  const [savedIndicator, setSavedIndicator] = useState(false)
  const saveTimeout = useRef<NodeJS.Timeout>()

  const activeNote = notes.find((n) => n.id === activeNoteId)

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleContentChange = useCallback(
    (value: string) => {
      if (!activeNote) return
      updateNote(activeNote.id, { content: value })
      setSavedIndicator(false)
      clearTimeout(saveTimeout.current)
      saveTimeout.current = setTimeout(() => setSavedIndicator(true), 900)
    },
    [activeNote, updateNote]
  )

  const handleDelete = () => {
    if (!activeNote) return
    const deleted = deleteNote(activeNote.id)
    if (!deleted) return
    toast("Note deleted", {
      action: {
        label: "Undo",
        onClick: () => {
          restoreNote(deleted)
          toast.success("Note restored")
        },
      },
    })
  }

  const handleAddNote = () => {
    addNote()
    toast.success("New note created")
  }

  const handleColorChange = (color: NoteColor) => {
    if (!activeNote) return
    updateNote(activeNote.id, { color })
  }

  if (compact) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-chart-3" />
              Quick Notes
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-chart-3/20 text-chart-3">
              {notes.length}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {notes.slice(0, 2).map((note) => {
            const color = (note.color ?? "default") as NoteColor
            const colorStyle = NOTE_COLORS[color] ?? NOTE_COLORS.default
            return (
              <button
                key={note.id}
                onClick={() => setActiveNote(note.id)}
                className={cn(
                  "w-full text-left p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors",
                  "border-l-2", colorStyle.border
                )}
              >
                <p className="text-sm font-medium truncate">{note.title}</p>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {note.content.slice(0, 50) || "Empty note"}
                </p>
              </button>
            )
          })}
          <Button variant="ghost" size="sm" className="w-full" onClick={handleAddNote}>
            <Plus className="w-3 h-3 mr-1" />
            New Note
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Notes</h2>
        <Button onClick={handleAddNote} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          New Note
        </Button>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Notes list — Recognition over recall */}
        <div className="w-64 flex flex-col shrink-0">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              aria-label="Search notes"
            />
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-1 pr-2">
              {filteredNotes.map((note) => {
                const color = (note.color ?? "default") as NoteColor
                const colorStyle = NOTE_COLORS[color] ?? NOTE_COLORS.default
                const isActive = activeNoteId === note.id

                return (
                  <button
                    key={note.id}
                    onClick={() => setActiveNote(note.id)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg transition-all duration-200 border-l-[3px]",
                      "hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring",
                      isActive
                        ? "bg-primary text-primary-foreground border-l-primary-foreground/40"
                        : cn("bg-card border border-border", colorStyle.border)
                    )}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <div className="flex items-center gap-2">
                      {!isActive && (
                        <span className={cn("w-2 h-2 rounded-full shrink-0", colorStyle.dot)} aria-hidden="true" />
                      )}
                      <p className="font-medium text-sm truncate">{note.title}</p>
                    </div>
                    <p className={cn(
                      "text-xs truncate mt-1",
                      isActive ? "text-primary-foreground/70" : "text-muted-foreground"
                    )}>
                      {note.content.slice(0, 40) || "Empty note"}
                    </p>
                    <p className={cn(
                      "text-[10px] mt-2",
                      isActive ? "text-primary-foreground/50" : "text-muted-foreground/60"
                    )}>
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                )
              })}
              {filteredNotes.length === 0 && (
                <div className="text-center py-8">
                  <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">No notes found</p>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-xs text-primary mt-1 hover:underline"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Note editor — Direct manipulation */}
        <Card className="flex-1 flex flex-col bg-card border-border min-h-0">
          {activeNote ? (
            <>
              {/* Editor header */}
              <CardHeader className="pb-2 flex-row items-center gap-2 space-y-0 border-b border-border">
                <Input
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0 bg-transparent flex-1"
                  aria-label="Note title"
                />

                {/* Color selector — Affordance: dots clearly selectable */}
                <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="Note color">
                  {(Object.entries(NOTE_COLORS) as [NoteColor, typeof NOTE_COLORS.default][]).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => handleColorChange(key)}
                      className={cn(
                        "w-4 h-4 rounded-full transition-all duration-150",
                        val.dot,
                        (activeNote.color ?? "default") === key
                          ? "ring-2 ring-offset-1 ring-foreground/50 scale-125"
                          : "hover:scale-110 opacity-70 hover:opacity-100"
                      )}
                      aria-label={`Set note color to ${val.label}`}
                      aria-pressed={(activeNote.color ?? "default") === key}
                    />
                  ))}
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive shrink-0 h-8 w-8"
                  onClick={handleDelete}
                  aria-label="Delete note"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardHeader>

              {/* Editor body */}
              <CardContent className="flex-1 flex flex-col pb-0 min-h-0">
                <Textarea
                  value={activeNote.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Start writing..."
                  className="flex-1 resize-none border-none p-3 focus-visible:ring-0 text-foreground bg-transparent font-mono text-sm leading-relaxed"
                  aria-label="Note content"
                />
              </CardContent>

              {/* Editor footer — Feedback: word count + save indicator */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-muted-foreground">
                <span>
                  {wordCount(activeNote.content)} words · {activeNote.content.length} characters
                </span>
                <span
                  className={cn(
                    "transition-all duration-300",
                    savedIndicator ? "text-success opacity-100" : "opacity-0"
                  )}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  Saved
                </span>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FileText className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" aria-hidden="true" />
                <p className="text-muted-foreground font-medium">Select a note or create a new one</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Your notes are saved automatically
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={handleAddNote}>
                  <Plus className="w-3 h-3 mr-1" />
                  New Note
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
