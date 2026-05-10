"use client"

import { useState } from "react"
import { useWorkspaceStore, TimetableEvent } from "@/lib/workspace-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Calendar, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const HOURS = Array.from({ length: 14 }, (_, i) => i + 7) // 7 AM to 8 PM

const colorOptions = [
  { id: "primary", label: "Teal", class: "bg-primary" },
  { id: "accent", label: "Blue", class: "bg-accent" },
  { id: "chart-3", label: "Purple", class: "bg-chart-3" },
  { id: "chart-4", label: "Orange", class: "bg-chart-4" },
  { id: "chart-5", label: "Pink", class: "bg-chart-5" },
]

const BLANK_EVENT: Omit<TimetableEvent, "id"> = {
  title: "",
  day: "Monday",
  startTime: "09:00",
  endTime: "10:00",
  color: "primary",
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

function validateTimes(start: string, end: string): string | null {
  if (toMinutes(end) <= toMinutes(start)) {
    return "End time must be after start time"
  }
  return null
}

function formatDuration(start: string, end: string): string {
  const diff = toMinutes(end) - toMinutes(start)
  const h = Math.floor(diff / 60)
  const m = diff % 60
  return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ""}` : `${m}m`
}

export function Timetable({ compact = false }: { compact?: boolean }) {
  const { events, addEvent, updateEvent, deleteEvent } = useWorkspaceStore()
  const [isAddingEvent, setIsAddingEvent] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<TimetableEvent | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [newEvent, setNewEvent] = useState<Omit<TimetableEvent, "id">>(BLANK_EVENT)
  const [editDraft, setEditDraft] = useState<Omit<TimetableEvent, "id">>(BLANK_EVENT)
  const [addError, setAddError] = useState<string | null>(null)
  const [editError, setEditError] = useState<string | null>(null)

  const handleAddEvent = () => {
    if (!newEvent.title.trim()) return
    const err = validateTimes(newEvent.startTime, newEvent.endTime)
    if (err) { setAddError(err); return }
    addEvent(newEvent)
    toast.success(`"${newEvent.title}" added to timetable`)
    setNewEvent(BLANK_EVENT)
    setAddError(null)
    setIsAddingEvent(false)
  }

  const handleOpenEdit = (event: TimetableEvent) => {
    setEditDraft({ title: event.title, day: event.day, startTime: event.startTime, endTime: event.endTime, color: event.color })
    setEditError(null)
    setIsEditing(true)
  }

  const handleSaveEdit = () => {
    if (!selectedEvent || !editDraft.title.trim()) return
    const err = validateTimes(editDraft.startTime, editDraft.endTime)
    if (err) { setEditError(err); return }
    updateEvent(selectedEvent.id, editDraft)
    toast.success("Event updated")
    setIsEditing(false)
    setSelectedEvent(null)
  }

  const handleDelete = (event: TimetableEvent) => {
    deleteEvent(event.id)
    toast("Event deleted", { description: event.title })
    setSelectedEvent(null)
    setIsEditing(false)
  }

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      primary: "bg-primary text-primary-foreground",
      accent: "bg-accent text-accent-foreground",
      "chart-3": "bg-chart-3 text-foreground",
      "chart-4": "bg-chart-4 text-foreground",
      "chart-5": "bg-chart-5 text-foreground",
    }
    return colorMap[color] || "bg-primary text-primary-foreground"
  }

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" })
  const todayEvents = events.filter((e) => e.day === today)

  const groupEventsByStartHour = (dayEvents: TimetableEvent[]) => {
    const slots: Record<string, TimetableEvent[]> = {}
    dayEvents.forEach((event) => {
      const hour = event.startTime.split(":")[0]
      if (!slots[hour]) slots[hour] = []
      slots[hour].push(event)
    })
    return slots
  }

  if (compact) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent" />
              Today&apos;s Schedule
            </span>
            <span className="text-xs text-muted-foreground">{today}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {todayEvents.length > 0 ? (
            todayEvents.map((event) => (
              <div key={event.id} className={cn("p-2 rounded-lg", getColorClass(event.color))}>
                <p className="text-sm font-medium">{event.title}</p>
                <p className="text-xs opacity-80">{event.startTime} – {event.endTime}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No events scheduled for today
            </p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Weekly Timetable</h2>

        {/* Add event dialog */}
        <Dialog open={isAddingEvent} onOpenChange={(open) => { setIsAddingEvent(open); if (!open) { setAddError(null); setNewEvent(BLANK_EVENT) } }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-popover border-border">
            <DialogHeader>
              <DialogTitle>Add New Event</DialogTitle>
              <DialogDescription>Schedule a class, study session, or any recurring event.</DialogDescription>
            </DialogHeader>
            <EventForm
              data={newEvent}
              onChange={setNewEvent}
              onSubmit={handleAddEvent}
              onCancel={() => { setIsAddingEvent(false); setAddError(null); setNewEvent(BLANK_EVENT) }}
              error={addError}
              submitLabel="Add Event"
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Timetable grid */}
      <Card className="flex-1 bg-card border-border overflow-auto">
        <CardContent className="p-0">
          <div className="min-w-200">
            {/* Day headers */}
            <div className="grid grid-cols-8 border-b border-border sticky top-0 bg-card z-10">
              <div className="p-3 text-xs font-medium text-muted-foreground border-r border-border">Time</div>
              {DAYS.map((day) => (
                <div
                  key={day}
                  className={cn(
                    "p-3 text-sm font-medium text-center border-r border-border last:border-r-0",
                    day === today ? "bg-primary/10 text-primary" : "text-foreground"
                  )}
                >
                  <span className="hidden md:inline">{day.slice(0, 3)}</span>
                  <span className="md:hidden">{day[0]}</span>
                </div>
              ))}
            </div>

            {/* Time slots + events overlay */}
            <div className="relative">
              {HOURS.map((hour) => (
                <div key={hour} className="grid grid-cols-8 border-b border-border">
                  <div className="p-2 text-xs text-muted-foreground border-r border-border h-12 flex items-start pt-1.5">
                    {hour.toString().padStart(2, "0")}:00
                  </div>
                  {DAYS.map((day) => (
                    <div key={`${day}-${hour}`} className="border-r border-border last:border-r-0 h-12" />
                  ))}
                </div>
              ))}

              {/* Events overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="grid grid-cols-8">
                  <div /> {/* time column spacer */}
                  {DAYS.map((day) => {
                    const dayEvents = events.filter((e) => e.day === day)
                    const grouped = groupEventsByStartHour(dayEvents)
                    return (
                      <div key={day} className="relative">
                        {Object.entries(grouped).map(([hourKey, slotEvents]) => {
                          const hour = parseInt(hourKey)
                          const top = (hour - 7) * 48
                          return (
                            <div
                              key={hourKey}
                              className="absolute left-1 right-1 pointer-events-auto"
                              style={{ top: `${top}px` }}
                            >
                              <div className="flex gap-0.5">
                                {slotEvents.map((event) => (
                                  <button
                                    key={event.id}
                                    onClick={() => { setSelectedEvent(event); setIsEditing(false) }}
                                    className={cn(
                                      "flex-1 h-10 rounded-md transition-all duration-200 px-1.5",
                                      "hover:scale-105 hover:shadow-lg hover:z-10 cursor-pointer",
                                      "flex items-center justify-center overflow-hidden",
                                      getColorClass(event.color)
                                    )}
                                    aria-label={`${event.title}, ${event.startTime}–${event.endTime}`}
                                    title={`${event.title} (${event.startTime}–${event.endTime})`}
                                  >
                                    <span className="text-[10px] font-medium truncate">{event.title}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Event detail / edit dialog */}
      <Dialog
        open={!!selectedEvent}
        onOpenChange={(open) => { if (!open) { setSelectedEvent(null); setIsEditing(false) } }}
      >
        <DialogContent className="bg-popover border-border">
          {selectedEvent && !isEditing && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className={cn("w-4 h-4 rounded-full", getColorClass(selectedEvent.color).split(" ")[0])} />
                  {selectedEvent.title}
                </DialogTitle>
                <DialogDescription>Event details</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Day</p>
                    <p className="text-sm font-medium">{selectedEvent.day}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Time</p>
                    <p className="text-sm font-medium">{selectedEvent.startTime} – {selectedEvent.endTime}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-medium">{formatDuration(selectedEvent.startTime, selectedEvent.endTime)}</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => handleOpenEdit(selectedEvent)}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => handleDelete(selectedEvent)}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </>
          )}

          {selectedEvent && isEditing && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Event</DialogTitle>
                <DialogDescription>Update the event details below.</DialogDescription>
              </DialogHeader>
              <EventForm
                data={editDraft}
                onChange={setEditDraft}
                onSubmit={handleSaveEdit}
                onCancel={() => setIsEditing(false)}
                error={editError}
                submitLabel="Save Changes"
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function EventForm({
  data,
  onChange,
  onSubmit,
  onCancel,
  error,
  submitLabel,
}: {
  data: Omit<TimetableEvent, "id">
  onChange: (d: Omit<TimetableEvent, "id">) => void
  onSubmit: () => void
  onCancel: () => void
  error: string | null
  submitLabel: string
}) {
  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label htmlFor="event-title">Event Title</Label>
        <Input
          id="event-title"
          value={data.title}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          placeholder="e.g., HCI Lecture"
          autoFocus
          onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="event-day">Day</Label>
          <Select value={data.day} onValueChange={(v) => onChange({ ...data, day: v })}>
            <SelectTrigger id="event-day"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="event-color">Color</Label>
          <Select value={data.color} onValueChange={(v) => onChange({ ...data, color: v })}>
            <SelectTrigger id="event-color"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[
                { id: "primary", label: "Teal", class: "bg-primary" },
                { id: "accent", label: "Blue", class: "bg-accent" },
                { id: "chart-3", label: "Purple", class: "bg-chart-3" },
                { id: "chart-4", label: "Orange", class: "bg-chart-4" },
                { id: "chart-5", label: "Pink", class: "bg-chart-5" },
              ].map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-3 h-3 rounded-full", c.class)} />
                    {c.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start-time">Start Time</Label>
          <Input
            id="start-time"
            type="time"
            value={data.startTime}
            onChange={(e) => onChange({ ...data, startTime: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end-time">End Time</Label>
          <Input
            id="end-time"
            type="time"
            value={data.endTime}
            onChange={(e) => onChange({ ...data, endTime: e.target.value })}
          />
        </div>
      </div>
      {/* Validation error — Error prevention feedback */}
      {error && (
        <p className="text-sm text-destructive flex items-center gap-1.5" role="alert">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button onClick={onSubmit} className="flex-1" disabled={!data.title.trim()}>
          {submitLabel}
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </div>
  )
}
