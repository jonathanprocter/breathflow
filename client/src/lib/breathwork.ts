/*
 * BreathFlow - Core Breathwork Engine
 * Inspired by the Spire Stone's Inspire framework algorithm
 * 
 * State Classification (from Spire's methodology):
 * - Calm: breathing slower than personal baseline
 * - Focus: breathing at/near baseline with high consistency  
 * - Tense: breathing faster than baseline with low consistency
 */

export type BreathState = "calm" | "focus" | "tense" | "neutral";

export interface BreathProtocol {
  id: string;
  name: string;
  description: string;
  category: "calm" | "focus" | "tense-reduction";
  inhaleTime: number; // seconds
  holdTime: number;   // seconds (0 = no hold)
  exhaleTime: number; // seconds
  holdAfterExhale: number; // seconds (0 = no hold)
  totalCycleTime: number; // computed
  recommendedDuration: number; // minutes
  bpmTarget: number; // breaths per minute target
  scienceBrief: string;
}

export interface BreathSession {
  id: string;
  protocolId: string;
  protocolName: string;
  startTime: number;
  endTime: number;
  duration: number; // seconds
  completedCycles: number;
  averageBpm: number;
  state: BreathState;
  notes: string;
}

export interface UserBaseline {
  averageBpm: number;
  averageInhale: number;
  averageExhale: number;
  lastUpdated: number;
}

// Spire-inspired breathing protocols
export const PROTOCOLS: BreathProtocol[] = [
  {
    id: "calm-deep",
    name: "Deep Calm",
    description: "Slow, deep breathing to activate the parasympathetic nervous system. Inspired by Spire's calm detection — breathing significantly slower than your baseline.",
    category: "calm",
    inhaleTime: 4,
    holdTime: 0,
    exhaleTime: 6,
    holdAfterExhale: 0,
    totalCycleTime: 10,
    recommendedDuration: 5,
    bpmTarget: 6,
    scienceBrief: "Research shows that breathing at 6 breaths per minute (resonance frequency) maximizes heart rate variability and activates the vagus nerve, promoting deep relaxation."
  },
  {
    id: "four-seven-eight",
    name: "4-7-8 Breathing",
    description: "Dr. Andrew Weil's relaxation technique. The extended exhale and breath hold powerfully calm the nervous system.",
    category: "calm",
    inhaleTime: 4,
    holdTime: 7,
    exhaleTime: 8,
    holdAfterExhale: 0,
    totalCycleTime: 19,
    recommendedDuration: 5,
    bpmTarget: 3.2,
    scienceBrief: "The 4-7-8 pattern forces the body to replenish oxygen while the long exhale stimulates the parasympathetic response. Clinically shown to reduce anxiety and improve sleep onset."
  },
  {
    id: "box-breathing",
    name: "Box Breathing",
    description: "Equal-phase breathing used by Navy SEALs for focus under pressure. Matches Spire's focus state — consistent, rhythmic breathing near your baseline.",
    category: "focus",
    inhaleTime: 4,
    holdTime: 4,
    exhaleTime: 4,
    holdAfterExhale: 4,
    totalCycleTime: 16,
    recommendedDuration: 5,
    bpmTarget: 3.75,
    scienceBrief: "Box breathing balances the autonomic nervous system by equalizing all breath phases. Used by military, athletes, and first responders to maintain calm focus under stress."
  },
  {
    id: "coherent-breathing",
    name: "Coherent Breathing",
    description: "Equal inhale and exhale at 5 breaths per minute. Creates optimal heart-brain coherence for sustained focus.",
    category: "focus",
    inhaleTime: 6,
    holdTime: 0,
    exhaleTime: 6,
    holdAfterExhale: 0,
    totalCycleTime: 12,
    recommendedDuration: 10,
    bpmTarget: 5,
    scienceBrief: "Coherent breathing at 5 BPM creates resonance between heart rate, blood pressure, and respiration. Studies show this maximizes HRV and promotes a state of alert calm."
  },
  {
    id: "tense-reduction",
    name: "Tension Release",
    description: "Quick tension-reducing technique inspired by Spire's 'Boost' feature. Short inhale with extended exhale to rapidly shift from tense to calm.",
    category: "tense-reduction",
    inhaleTime: 3,
    holdTime: 0,
    exhaleTime: 6,
    holdAfterExhale: 2,
    totalCycleTime: 11,
    recommendedDuration: 3,
    bpmTarget: 5.5,
    scienceBrief: "When tense, breathing becomes fast and erratic (as Spire detected). The 1:2 inhale-to-exhale ratio rapidly activates the parasympathetic brake, reducing cortisol and heart rate."
  },
  {
    id: "physiological-sigh",
    name: "Physiological Sigh",
    description: "Double inhale followed by extended exhale. The fastest known way to reduce real-time stress, discovered by Stanford researchers.",
    category: "tense-reduction",
    inhaleTime: 2.5,
    holdTime: 1,
    exhaleTime: 5,
    holdAfterExhale: 1.5,
    totalCycleTime: 10,
    recommendedDuration: 3,
    bpmTarget: 6,
    scienceBrief: "Stanford's Huberman Lab found that cyclic physiological sighing (double inhale + long exhale) is more effective than meditation for reducing stress in real-time. One cycle can shift your state."
  }
];

// Breath state classification (Spire algorithm logic)
export function classifyBreathState(
  currentBpm: number,
  baselineBpm: number,
  consistency: number // 0-1, where 1 = perfectly consistent
): BreathState {
  const ratio = currentBpm / baselineBpm;
  
  if (ratio < 0.8) return "calm";
  if (ratio >= 0.9 && ratio <= 1.15 && consistency > 0.7) return "focus";
  if (ratio > 1.2 && consistency < 0.5) return "tense";
  return "neutral";
}

// Session storage
const SESSIONS_KEY = "breathflow_sessions";
const BASELINE_KEY = "breathflow_baseline";

export function getSessions(): BreathSession[] {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSession(session: BreathSession): void {
  const sessions = getSessions();
  sessions.unshift(session);
  // Keep last 100 sessions
  if (sessions.length > 100) sessions.length = 100;
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getBaseline(): UserBaseline {
  try {
    const data = localStorage.getItem(BASELINE_KEY);
    if (data) return JSON.parse(data);
  } catch { /* use default */ }
  return {
    averageBpm: 14.2, // Spire's default baseline from training data
    averageInhale: 1.5,
    averageExhale: 1.4,
    lastUpdated: Date.now()
  };
}

export function saveBaseline(baseline: UserBaseline): void {
  localStorage.setItem(BASELINE_KEY, JSON.stringify(baseline));
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function getStateColor(state: BreathState): string {
  switch (state) {
    case "calm": return "var(--color-calm)";
    case "focus": return "var(--color-focus)";
    case "tense": return "var(--color-tense)";
    default: return "var(--color-muted-foreground)";
  }
}

export function getStreaks(sessions: BreathSession[]): { current: number; longest: number; total: number } {
  if (sessions.length === 0) return { current: 0, longest: 0, total: sessions.length };
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let current = 0;
  let longest = 0;
  let streak = 0;
  let lastDate: string | null = null;
  
  const sortedSessions = [...sessions].sort((a, b) => b.startTime - a.startTime);
  
  for (const session of sortedSessions) {
    const sessionDate = new Date(session.startTime);
    sessionDate.setHours(0, 0, 0, 0);
    const dateStr = sessionDate.toISOString().split("T")[0];
    
    if (dateStr === lastDate) continue;
    
    if (!lastDate) {
      streak = 1;
      lastDate = dateStr;
      continue;
    }
    
    const lastD = new Date(lastDate);
    const diff = (lastD.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24);
    
    if (diff === 1) {
      streak++;
    } else {
      if (streak > longest) longest = streak;
      streak = 1;
    }
    
    lastDate = dateStr;
  }
  
  if (streak > longest) longest = streak;
  
  // Check if current streak includes today
  const latestSession = sortedSessions[0];
  const latestDate = new Date(latestSession.startTime);
  latestDate.setHours(0, 0, 0, 0);
  const diffToday = (today.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24);
  current = diffToday <= 1 ? streak : 0;
  
  return { current, longest, total: sessions.length };
}
