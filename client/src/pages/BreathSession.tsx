/*
 * BreathSession Page - Active guided breathing session
 * Design: Full-screen immersive experience with the breath orb
 * Core feature inspired by Spire's "Boost" guided breathing
 * Now includes camera-based rPPG biofeedback via VitalLens.js
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Pause, Play, RotateCcw, Check, Volume2, VolumeX } from "lucide-react";
import BreathOrb from "@/components/BreathOrb";
import CameraBiofeedback from "@/components/CameraBiofeedback";
import { PROTOCOLS, saveSession, formatDuration, type BreathProtocol } from "@/lib/breathwork";
import { nanoid } from "nanoid";
import { toast } from "sonner";

type Phase = "inhale" | "hold" | "exhale" | "holdAfterExhale" | "idle";

export default function BreathSession() {
  const params = useParams<{ protocol: string }>();
  const [, navigate] = useLocation();
  const protocol = PROTOCOLS.find((p) => p.id === params.protocol);

  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [duration, setDuration] = useState(5); // minutes
  const [soundEnabled, setSoundEnabled] = useState(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseStartRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Use hex colors for BreathOrb since it builds gradient strings
  const getPhaseColor = () => {
    if (!protocol) return "#2dd4a8";
    switch (protocol.category) {
      case "calm": return "#2dd4a8";
      case "focus": return "#d4a82d";
      case "tense-reduction": return "#e05a3a";
    }
  };

  const playTone = useCallback((freq: number, dur: number) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + dur);
    } catch { /* audio not available */ }
  }, [soundEnabled]);

  const getNextPhase = useCallback((current: Phase, p: BreathProtocol): { phase: Phase; duration: number } => {
    switch (current) {
      case "idle":
      case "holdAfterExhale":
        return { phase: "inhale", duration: p.inhaleTime };
      case "inhale":
        if (p.holdTime > 0) return { phase: "hold", duration: p.holdTime };
        return { phase: "exhale", duration: p.exhaleTime };
      case "hold":
        return { phase: "exhale", duration: p.exhaleTime };
      case "exhale":
        if (p.holdAfterExhale > 0) return { phase: "holdAfterExhale", duration: p.holdAfterExhale };
        return { phase: "inhale", duration: p.inhaleTime };
      default:
        return { phase: "inhale", duration: p.inhaleTime };
    }
  }, []);

  const startSession = () => {
    if (!protocol) return;
    setIsActive(true);
    setIsPaused(false);
    setIsComplete(false);
    setTotalElapsed(0);
    setCompletedCycles(0);
    const first = getNextPhase("idle", protocol);
    setPhase(first.phase);
    setPhaseTimeLeft(first.duration);
    phaseStartRef.current = Date.now();
    playTone(440, 0.3);
  };

  const pauseSession = () => {
    setIsPaused(!isPaused);
  };

  const resetSession = () => {
    setIsActive(false);
    setIsPaused(false);
    setPhase("idle");
    setPhaseTimeLeft(0);
    setTotalElapsed(0);
    setCompletedCycles(0);
    setIsComplete(false);
  };

  const completeSession = useCallback(() => {
    if (!protocol) return;
    setIsActive(false);
    setIsComplete(true);

    const session = {
      id: nanoid(),
      protocolId: protocol.id,
      protocolName: protocol.name,
      startTime: Date.now() - totalElapsed * 1000,
      endTime: Date.now(),
      duration: totalElapsed,
      completedCycles,
      averageBpm: 60 / protocol.totalCycleTime,
      state: protocol.category === "calm" ? "calm" as const :
             protocol.category === "focus" ? "focus" as const : "neutral" as const,
      notes: "",
    };
    saveSession(session);
    toast.success("Session complete! Great breathing practice.");
  }, [protocol, totalElapsed, completedCycles]);

  // Main timer loop
  useEffect(() => {
    if (!isActive || isPaused || !protocol) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTotalElapsed((prev) => {
        const next = prev + 0.1;
        if (next >= duration * 60) {
          completeSession();
          return prev;
        }
        return next;
      });

      setPhaseTimeLeft((prev) => {
        const next = prev - 0.1;
        if (next <= 0) {
          const nextPhase = getNextPhase(phase, protocol);
          setPhase(nextPhase.phase);

          if (nextPhase.phase === "inhale" && phase !== "idle") {
            setCompletedCycles((c) => c + 1);
          }

          if (nextPhase.phase === "inhale") playTone(523, 0.2);
          else if (nextPhase.phase === "exhale") playTone(392, 0.2);
          else if (nextPhase.phase === "hold" || nextPhase.phase === "holdAfterExhale") playTone(440, 0.15);

          return nextPhase.duration;
        }
        return next;
      });
    }, 100);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, isPaused, protocol, phase, duration, completeSession, getNextPhase, playTone]);

  if (!protocol) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Protocol not found</p>
      </div>
    );
  }

  const progress = totalElapsed / (duration * 60);

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Ambient background glow */}
      <div
        className="absolute inset-0 opacity-20 transition-all duration-1000"
        style={{
          background: `radial-gradient(ellipse at center, ${getPhaseColor()}30 0%, transparent 60%)`,
        }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between p-4 lg:p-6">
        <button
          onClick={() => {
            if (isActive && !isComplete) {
              if (confirm("End this session?")) {
                if (totalElapsed > 10) completeSession();
                else navigate("/protocols");
              }
            } else {
              navigate("/protocols");
            }
          }}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">Back</span>
        </button>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Main content - responsive layout */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center px-4 gap-6 lg:gap-12">
        {/* Left side: Breath Orb and controls */}
        <div className="flex flex-col items-center">
          <AnimatePresence mode="wait">
            {isComplete ? (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-full bg-calm/20 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-calm" />
                </div>
                <h2 className="font-display text-3xl text-foreground mb-2">Session Complete</h2>
                <p className="text-muted-foreground mb-6">
                  {completedCycles} cycles · {formatDuration(totalElapsed)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={resetSession}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-foreground hover:border-white/15 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Again
                  </button>
                  <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-calm text-background font-medium hover:brightness-110 transition-all"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="session"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center"
              >
                {/* Protocol name */}
                <h2 className="font-display text-2xl text-foreground mb-2">{protocol.name}</h2>

                {/* Timer */}
                <div className="font-mono text-sm text-muted-foreground mb-6">
                  {isActive ? (
                    <span>
                      {formatDuration(totalElapsed)} / {formatDuration(duration * 60)}
                      <span className="ml-3">·</span>
                      <span className="ml-3">{completedCycles} cycles</span>
                    </span>
                  ) : (
                    <span>{duration} minute session</span>
                  )}
                </div>

                {/* Breath Orb */}
                <div className="mb-6">
                  <BreathOrb
                    phase={phase}
                    inhaleTime={protocol.inhaleTime}
                    holdTime={protocol.holdTime}
                    exhaleTime={protocol.exhaleTime}
                    holdAfterExhale={protocol.holdAfterExhale}
                    isActive={isActive && !isPaused}
                    stateColor={getPhaseColor()}
                  />
                </div>

                {/* Phase time remaining */}
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-mono text-4xl text-foreground/80 mb-6 tabular-nums"
                  >
                    {Math.ceil(phaseTimeLeft)}
                  </motion.div>
                )}

                {/* Duration selector (pre-session) */}
                {!isActive && (
                  <div className="flex items-center gap-2 mb-6">
                    {[1, 3, 5, 10, 15].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => setDuration(mins)}
                        className={`px-4 py-2 rounded-full text-sm font-mono transition-all ${
                          duration === mins
                            ? "bg-calm/20 text-calm border border-calm/30"
                            : "glass-panel text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                )}

                {/* Controls */}
                <div className="flex items-center gap-4">
                  {!isActive ? (
                    <button
                      onClick={startSession}
                      className="flex items-center gap-2 px-8 py-3 rounded-full bg-calm text-background font-medium text-lg hover:brightness-110 transition-all shadow-lg shadow-calm/20"
                    >
                      <Play className="w-5 h-5" />
                      Begin
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={resetSession}
                        className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
                      >
                        <RotateCcw className="w-5 h-5" />
                      </button>
                      <button
                        onClick={pauseSession}
                        className="w-16 h-16 rounded-full bg-calm/20 border border-calm/30 flex items-center justify-center text-calm hover:bg-calm/30 transition-all"
                      >
                        {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
                      </button>
                      <button
                        onClick={() => {
                          if (totalElapsed > 10) completeSession();
                          else resetSession();
                        }}
                        className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Breath pattern guide */}
                {!isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6 glass-panel rounded-2xl p-5 max-w-sm text-center"
                  >
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <div className="text-center">
                        <div className="font-mono text-lg text-foreground">{protocol.inhaleTime}s</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Inhale</div>
                      </div>
                      {protocol.holdTime > 0 && (
                        <>
                          <div className="w-4 h-px bg-white/10" />
                          <div className="text-center">
                            <div className="font-mono text-lg text-foreground">{protocol.holdTime}s</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Hold</div>
                          </div>
                        </>
                      )}
                      <div className="w-4 h-px bg-white/10" />
                      <div className="text-center">
                        <div className="font-mono text-lg text-foreground">{protocol.exhaleTime}s</div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Exhale</div>
                      </div>
                      {protocol.holdAfterExhale > 0 && (
                        <>
                          <div className="w-4 h-px bg-white/10" />
                          <div className="text-center">
                            <div className="font-mono text-lg text-foreground">{protocol.holdAfterExhale}s</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Hold</div>
                          </div>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {protocol.scienceBrief}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right side: Camera Biofeedback Panel */}
        {!isComplete && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full lg:w-auto lg:self-center"
          >
            <CameraBiofeedback
              isSessionActive={isActive}
              isPaused={isPaused}
              targetBpm={protocol.bpmTarget}
              stateColor={getPhaseColor()}
            />
          </motion.div>
        )}
      </div>

      {/* Progress bar */}
      {isActive && !isComplete && (
        <div className="relative z-10 px-4 pb-6">
          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: getPhaseColor(), width: `${progress * 100}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
