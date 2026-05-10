"use client"

import { useState } from "react"
import { useWorkspaceStore, Task } from "@/lib/workspace-store"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Plus, Trash2, GripVertical, Clock, AlertCircle, CheckCircle2, ChevronDown,
  ChevronUp, CalendarDays,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const columns = [
  { id: "todo" as const, title: "To Do", icon: Clock, color: "text-chart-4" },
  { id: "in-progress" as const, title: "In Progress", icon: AlertCircle, color: "text-primary" },
  { id: "done" as const, title: "Done", icon: CheckCircle2, color: "text-success" },
]

const priorityColors = {
  low: "bg-muted text-muted-foreground border-muted",
  medium: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  high: "bg-destructive/20 text-destructive border-destructive/30",
}

function isOverdue(dueDate?: string, status?: string) {
  if (!dueDate || status === "done") return false
  return new Date(dueDate) < new Date(new Date().toDateString())
}

export function TaskBoard({ compact = false }: { compact?: boolean }) {
  const { tasks, addTask, updateTask, deleteTask, moveTask, restoreTask } = useWorkspaceStore()
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskDesc, setNewTaskDesc] = useState("")
  const [showDescField, setShowDescField] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set())

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return
    const status = result.destination.droppableId as Task["status"]
    moveTask(result.draggableId, status)
  }

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask({
        title: newTaskTitle.trim(),
        description: newTaskDesc.trim() || undefined,
        status: "todo",
        priority: "medium",
      })
      toast.success("Task added")
      setNewTaskTitle("")
      setNewTaskDesc("")
      setShowDescField(false)
      setIsAdding(false)
    }
  }

  const handleDelete = (task: Task) => {
    deleteTask(task.id)
    toast("Task deleted", {
      action: {
        label: "Undo",
        onClick: () => {
          restoreTask(task)
          toast.success("Task restored")
        },
      },
    })
  }

  const handleQuickComplete = (task: Task) => {
    moveTask(task.id, "done")
    toast.success(`"${task.title}" marked as done`, { icon: "✅" })
  }

  const toggleExpand = (id: string) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  if (compact) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center justify-between">
            <span>Tasks Overview</span>
            <div className="flex gap-2 text-xs">
              <Badge variant="secondary" className="font-normal">
                {tasks.filter((t) => t.status === "todo").length} todo
              </Badge>
              <Badge className="bg-primary/20 text-primary font-normal border-0">
                {tasks.filter((t) => t.status === "in-progress").length} active
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {tasks
            .filter((t) => t.status !== "done")
            .slice(0, 3)
            .map((task) => (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg",
                  isOverdue(task.dueDate, task.status)
                    ? "bg-destructive/10 border border-destructive/20"
                    : "bg-secondary/50"
                )}
              >
                <button
                  onClick={() => handleQuickComplete(task)}
                  className="text-muted-foreground hover:text-success transition-colors shrink-0"
                  aria-label={`Mark "${task.title}" as done`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <span className="text-sm flex-1 truncate">{task.title}</span>
                <Badge
                  variant="outline"
                  className={cn("text-[10px]", priorityColors[task.priority])}
                >
                  {task.priority}
                </Badge>
              </div>
            ))}
          {tasks.filter((t) => t.status !== "done").length > 3 && (
            <p className="text-xs text-muted-foreground text-center py-1">
              +{tasks.filter((t) => t.status !== "done").length - 3} more tasks
            </p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Task Board</h2>
        <Button onClick={() => setIsAdding(true)} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Add task form — Closure principle: clear start, middle, end */}
      {isAdding && (
        <div
          className="mb-4 p-4 bg-card rounded-xl border border-border shadow-sm animate-in fade-in-0 slide-in-from-top-2"
          role="region"
          aria-label="Add new task"
        >
          <div className="space-y-2">
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="What needs to be done?"
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleAddTask()}
              autoFocus
              aria-label="New task title"
            />
            {showDescField && (
              <Textarea
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Add a description (optional)"
                rows={2}
                className="resize-none text-sm"
                aria-label="Task description"
              />
            )}
            <div className="flex gap-2 items-center">
              <Button onClick={handleAddTask} size="sm" disabled={!newTaskTitle.trim()}>
                Add Task
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDescField(!showDescField)}
                className="text-muted-foreground"
              >
                {showDescField ? "Hide" : "Add description"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setIsAdding(false); setNewTaskTitle(""); setNewTaskDesc(""); setShowDescField(false) }}
                className="ml-auto"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Kanban board — Direct manipulation */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column.id)
            return (
              <div key={column.id} className="flex flex-col">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <column.icon className={cn("w-4 h-4", column.color)} aria-hidden="true" />
                  <h3 className="font-medium text-foreground">{column.title}</h3>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {columnTasks.length}
                  </Badge>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={cn(
                        "flex-1 min-h-50 p-2 rounded-xl border-2 border-dashed transition-colors duration-200",
                        snapshot.isDraggingOver
                          ? "border-primary bg-primary/5"
                          : "border-border bg-secondary/20"
                      )}
                      aria-label={`${column.title} column, ${columnTasks.length} tasks`}
                    >
                      {columnTasks.map((task, index) => {
                        const overdue = isOverdue(task.dueDate, task.status)
                        const isExpanded = expandedTasks.has(task.id)

                        return (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={cn(
                                  "mb-2 bg-card rounded-lg border shadow-sm",
                                  "transition-all duration-200",
                                  snapshot.isDragging
                                    ? "shadow-lg ring-2 ring-primary rotate-1"
                                    : "hover:shadow-md",
                                  overdue ? "border-destructive/40" : "border-border"
                                )}
                              >
                                <div className="p-3">
                                  <div className="flex items-start gap-2">
                                    {/* Drag handle */}
                                    <div
                                      {...provided.dragHandleProps}
                                      className="mt-0.5 text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing shrink-0"
                                      aria-label="Drag to reorder"
                                    >
                                      <GripVertical className="w-4 h-4" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                      {/* Title row */}
                                      <div className="flex items-start gap-1">
                                        <p className={cn(
                                          "text-sm font-medium text-foreground flex-1",
                                          task.status === "done" && "line-through text-muted-foreground"
                                        )}>
                                          {task.title}
                                        </p>
                                        {/* Expand/collapse if description exists */}
                                        {task.description && (
                                          <button
                                            onClick={() => toggleExpand(task.id)}
                                            className="text-muted-foreground hover:text-foreground mt-0.5 shrink-0"
                                            aria-label={isExpanded ? "Collapse description" : "Expand description"}
                                          >
                                            {isExpanded
                                              ? <ChevronUp className="w-3.5 h-3.5" />
                                              : <ChevronDown className="w-3.5 h-3.5" />}
                                          </button>
                                        )}
                                      </div>

                                      {/* Description (expanded) */}
                                      {task.description && isExpanded && (
                                        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                                          {task.description}
                                        </p>
                                      )}

                                      {/* Meta row: priority + due date */}
                                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <button
                                              className={cn(
                                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors hover:opacity-80",
                                                priorityColors[task.priority]
                                              )}
                                              aria-label={`Priority: ${task.priority}. Click to change`}
                                            >
                                              {task.priority}
                                              <ChevronDown className="w-3 h-3" />
                                            </button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="start" className="min-w-25">
                                            {(["low", "medium", "high"] as const).map((p) => (
                                              <DropdownMenuItem
                                                key={p}
                                                onClick={() => updateTask(task.id, { priority: p })}
                                                className="text-xs capitalize"
                                              >
                                                <span className={cn(
                                                  "w-2 h-2 rounded-full mr-2",
                                                  p === "low" && "bg-muted-foreground",
                                                  p === "medium" && "bg-chart-4",
                                                  p === "high" && "bg-destructive"
                                                )} />
                                                {p}
                                              </DropdownMenuItem>
                                            ))}
                                          </DropdownMenuContent>
                                        </DropdownMenu>

                                        {task.dueDate && (
                                          <span
                                            className={cn(
                                              "inline-flex items-center gap-1 text-[10px]",
                                              overdue
                                                ? "text-destructive font-medium"
                                                : "text-muted-foreground"
                                            )}
                                            aria-label={overdue ? `Overdue: ${task.dueDate}` : `Due: ${task.dueDate}`}
                                          >
                                            <CalendarDays className="w-3 h-3" />
                                            {overdue ? "Overdue · " : ""}
                                            {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                          </span>
                                        )}

                                        {/* Due date picker */}
                                        <input
                                          type="date"
                                          value={task.dueDate || ""}
                                          onChange={(e) => updateTask(task.id, { dueDate: e.target.value || undefined })}
                                          className="sr-only"
                                          id={`due-${task.id}`}
                                          aria-label="Set due date"
                                        />
                                      </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex flex-col gap-1 shrink-0">
                                      {/* Quick complete button — only for non-done tasks */}
                                      {task.status !== "done" && (
                                        <button
                                          onClick={() => handleQuickComplete(task)}
                                          className="text-muted-foreground hover:text-success transition-colors"
                                          aria-label={`Mark "${task.title}" as done`}
                                          title="Mark as done"
                                        >
                                          <CheckCircle2 className="w-4 h-4" />
                                        </button>
                                      )}
                                      {/* Delete with undo toast */}
                                      <button
                                        onClick={() => handleDelete(task)}
                                        className="text-muted-foreground hover:text-destructive transition-colors"
                                        aria-label={`Delete task: ${task.title}`}
                                        title="Delete task"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        )
                      })}
                      {provided.placeholder}
                      {columnTasks.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-10 text-muted-foreground/50">
                          <column.icon className="w-6 h-6 mb-2" aria-hidden="true" />
                          <p className="text-xs">Drop tasks here</p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            )
          })}
        </div>
      </DragDropContext>
    </div>
  )
}
