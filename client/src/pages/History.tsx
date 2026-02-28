/*
 * History Page - Session history and streak tracking
 * Design: Organic Biomorphism - glass panels, flowing data visualization
 * Inspired by Spire's daily/weekly stats and streak tracking
 */

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Calendar, Clock, Flame, TrendingUp, Wind, Target, Zap, Trash2 } from "lucide-react";
import Navigation from "@/components/Navigation";
import { getSessions, getStreaks, formatDuration, type BreathSession } from "@/lib/breathwork";

export default function History() {
  const [sessions, setSessions] = useState(() => getSessions());
  const streaks = useMemo(() => getStreaks(sessions), [sessions]);

  const totalMinutes = useMemo(
    () => Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / 60),
    [sessions]
  );

  const weekSessions = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return sessions.filter((s) => s.startTime >= weekAgo);
  }, [sessions]);

  const weekMinutes = useMemo(
    () => Math.round(weekSessions.reduce((acc, s) => acc + s.duration, 0) / 60),
    [weekSessions]
  );

  // Group sessions by date
  const groupedSessions = useMemo(() => {
    const groups: Record<string, BreathSession[]> = {};
    for (const session of sessions) {
      const date = new Date(session.startTime).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(session);
    }
    return groups;
  }, [sessions]);

  const clearHistory = () => {
    if (confirm("Clear all session history? This cannot be undone.")) {
      localStorage.removeItem("breathflow_sessions");
      setSessions([]);
    }
  };

  const getProtocolIcon = (name: string) => {
    if (name.toLowerCase().includes("calm") || name.toLowerCase().includes("4-7-8"))
      return <Wind className="w-4 h-4 text-calm" />;
    if (name.toLowerCase().includes("box") || name.toLowerCase().includes("coherent"))
      return <Target className="w-4 h-4 text-focus" />;
    return <Zap className="w-4 h-4 text-tense" />;
  };

  // Build a 7-day activity chart
  const weekChart = useMemo(() => {
    const days: { label: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      const dayMins = sessions
        .filter((s) => s.startTime >= date.getTime() && s.startTime < nextDay.getTime())
        .reduce((acc, s) => acc + s.duration, 0) / 60;
      days.push({
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        minutes: Math.round(dayMins * 10) / 10,
      });
    }
    return days;
  }, [sessions]);

  const maxMins = Math.max(...weekChart.map((d) => d.minutes), 1);

  return (
    <div className="min-h-screen pb-24 lg:pt-16 lg:pb-8">
      <Navigation />

      <div className="container pt-8 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <h1 className="font-display text-3xl lg:text-5xl text-foreground">History</h1>
          {sessions.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {[
            { icon: Flame, label: "Current Streak", value: `${streaks.current} days`, color: "focus" },
            { icon: TrendingUp, label: "Longest Streak", value: `${streaks.longest} days`, color: "calm" },
            { icon: Clock, label: "This Week", value: `${weekMinutes} min`, color: "calm" },
            { icon: Calendar, label: "Total Sessions", value: `${sessions.length}`, color: "tense" },
          ].map((stat) => (
            <div key={stat.label} className="glass-panel rounded-xl p-4">
              <stat.icon className="w-4 h-4 mb-2" style={{ color: `var(--color-${stat.color})` }} />
              <div className="font-mono text-xl text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Weekly Chart */}
        <motion.div
          className="glass-panel rounded-2xl p-5 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-display text-lg text-foreground mb-4">This Week</h3>
          <div className="flex items-end gap-2 h-32">
            {weekChart.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col justify-end" style={{ height: 96 }}>
                  <motion.div
                    className="w-full rounded-t-md"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max((day.minutes / maxMins) * 100, day.minutes > 0 ? 8 : 0)}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                    style={{
                      background: day.minutes > 0
                        ? "linear-gradient(to top, var(--color-calm), var(--color-calm-glow))"
                        : "var(--color-muted)",
                      minHeight: day.minutes > 0 ? 4 : 2,
                    }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{day.label}</span>
              </div>
            ))}
          </div>
          <div className="text-right mt-2">
            <span className="text-xs text-muted-foreground">{totalMinutes} total minutes</span>
          </div>
        </motion.div>

        {/* Session List */}
        {sessions.length === 0 ? (
          <motion.div
            className="glass-panel rounded-2xl p-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Wind className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <h3 className="font-display text-lg text-foreground mb-1">No sessions yet</h3>
            <p className="text-sm text-muted-foreground">
              Complete a breathing session to see your history here.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedSessions).map(([date, daySessions]) => (
              <motion.div
                key={date}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="text-sm text-muted-foreground mb-3 font-medium">{date}</h3>
                <div className="space-y-2">
                  {daySessions.map((session) => (
                    <div
                      key={session.id}
                      className="glass-panel rounded-xl p-4 flex items-center gap-4"
                    >
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5">
                        {getProtocolIcon(session.protocolName)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {session.protocolName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(session.startTime).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm text-foreground">
                          {formatDuration(session.duration)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {session.completedCycles} cycles
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
