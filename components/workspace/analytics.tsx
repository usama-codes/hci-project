"use client";

import { useWorkspaceStore } from "@/lib/workspace-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Target,
  Clock,
  CheckCircle2,
  Flame,
  Trophy,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

export function Analytics({ compact = false }: { compact?: boolean }) {
  const { tasks, pomodoroSessions, notes } = useWorkspaceStore();

  // Calculate statistics
  const stats = useMemo(() => {
    const completedTasks = tasks.filter((t) => t.status === "done").length;
    const totalTasks = tasks.length;
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalFocusMinutes = pomodoroSessions.reduce(
      (acc, s) => acc + s.duration,
      0,
    );
    const totalFocusHours = Math.floor(totalFocusMinutes / 60);

    // Group sessions by date for chart
    const sessionsByDate = pomodoroSessions.reduce(
      (acc, session) => {
        const date = session.date;
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split("T")[0];
      return {
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        sessions: sessionsByDate[dateStr] || 0,
        minutes: (sessionsByDate[dateStr] || 0) * 25,
      };
    });

    // Calculate streak
    let streak = 0;
    const today = new Date().toISOString().split("T")[0];
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date();
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (sessionsByDate[dateStr]) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return {
      completedTasks,
      totalTasks,
      completionRate,
      totalFocusMinutes,
      totalFocusHours,
      totalNotes: notes.length,
      sessionsToday: sessionsByDate[today] || 0,
      streak,
      last7Days,
    };
  }, [tasks, pomodoroSessions, notes]);

  // Task status distribution
  const taskDistribution = [
    {
      name: "To Do",
      value: tasks.filter((t) => t.status === "todo").length,
      color: "var(--chart-4)",
    },
    {
      name: "In Progress",
      value: tasks.filter((t) => t.status === "in-progress").length,
      color: "var(--primary)",
    },
    {
      name: "Done",
      value: tasks.filter((t) => t.status === "done").length,
      color: "var(--success)",
    },
  ].filter((d) => d.value > 0);

  if (compact) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-success" />
            Weekly Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-24">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.last7Days}>
                <defs>
                  <linearGradient
                    id="colorSessions"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="var(--primary)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--primary)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="sessions"
                  stroke="var(--primary)"
                  fillOpacity={1}
                  fill="url(#colorSessions)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between mt-2 text-xs">
            <span className="text-muted-foreground">
              {stats.sessionsToday} sessions today
            </span>
            <span className="text-primary font-medium flex items-center gap-1">
              <Flame className="w-3 h-3" />
              {stats.streak} day streak
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground">
          Productivity Analytics
        </h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Flame className="w-4 h-4 text-chart-4" />
          <span className="font-medium text-foreground">
            {stats.streak} day streak
          </span>
        </div>
      </div>

      {/* Stats cards - Visibility & immediate feedback */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Clock}
          iconColor="text-primary"
          label="Focus Time"
          value={`${stats.totalFocusHours}h ${stats.totalFocusMinutes % 60}m`}
          subtext="Total accumulated"
        />
        <StatCard
          icon={Target}
          iconColor="text-success"
          label="Completion Rate"
          value={`${stats.completionRate}%`}
          subtext={`${stats.completedTasks}/${stats.totalTasks} tasks`}
        />
        <StatCard
          icon={CheckCircle2}
          iconColor="text-chart-3"
          label="Sessions Today"
          value={stats.sessionsToday.toString()}
          subtext={`${stats.sessionsToday * 25} minutes`}
        />
        <StatCard
          icon={Trophy}
          iconColor="text-chart-4"
          label="Notes Created"
          value={stats.totalNotes.toString()}
          subtext="Knowledge captured"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
        {/* Focus time chart */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Weekly Focus Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="date"
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "var(--foreground)" }}
                  />
                  <Bar
                    dataKey="sessions"
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Task distribution */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Task Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {taskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--popover-foreground)",
                    }}
                    labelStyle={{ color: "var(--popover-foreground)" }}
                    itemStyle={{ color: "var(--popover-foreground)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 mt-4">
              {taskDistribution.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Motivational section - Recognition principle */}
      <Card className="mt-4 bg-linear-to-r from-primary/10 via-accent/10 to-chart-3/10 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Star className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {stats.completionRate >= 80
                  ? "Outstanding Progress!"
                  : stats.completionRate >= 50
                    ? "You're Making Great Strides!"
                    : "Keep Going, Every Step Counts!"}
              </p>
              <p className="text-sm text-muted-foreground">
                {stats.completionRate >= 80
                  ? `You've completed ${stats.completionRate}% of your tasks. Excellent work!`
                  : stats.completionRate >= 50
                    ? `${stats.completedTasks} tasks done. You're halfway to your goals!`
                    : `You've completed ${stats.completedTasks} tasks. Build momentum one task at a time.`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  iconColor,
  label,
  value,
  subtext,
}: {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
          </div>
          <div className={cn("p-2 rounded-lg bg-secondary", iconColor)}>
            <Icon className="w-4 h-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
