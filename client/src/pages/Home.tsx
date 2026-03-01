/*
 * Home Page - BreathFlow Clinical Breathwork Companion
 * Design: Organic Biomorphism - breath orb hero, flowing layout, glass panels
 * Features inspired by Spire Stone: state awareness, streaks, quick boosts
 */

import { motion } from "framer-motion";
import { Link } from "wouter";
import { Wind, Flame, Target, Zap, ArrowRight, TrendingUp, Calendar } from "lucide-react";
import Navigation from "@/components/Navigation";
import { getSessions, getStreaks, PROTOCOLS } from "@/lib/breathwork";
import { useMemo } from "react";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/breath-orb-hero-6dsRF5NhL9prXCt89RZV9t.webp";
const CALM_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/calm-state-P9AXPMwwfEDFqczRmZYHbt.webp";
const FOCUS_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/focus-state-6DxVvJfbkKyr7kQGk26Ed2.webp";
const TENSE_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/tense-state-E29LD2NMufjZ23gnsVtgTP.webp";

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function Home() {
  const sessions = useMemo(() => getSessions(), []);
  const streaks = useMemo(() => getStreaks(sessions), [sessions]);
  const todaySessions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return sessions.filter((s) => s.startTime >= today.getTime());
  }, [sessions]);
  const todayMinutes = useMemo(
    () => Math.round(todaySessions.reduce((acc, s) => acc + s.duration, 0) / 60),
    [todaySessions]
  );

  const quickProtocols = [
    { ...PROTOCOLS.find((p) => p.id === "tense-reduction")!, icon: Zap, color: "tense", img: TENSE_IMG },
    { ...PROTOCOLS.find((p) => p.id === "calm-deep")!, icon: Wind, color: "calm", img: CALM_IMG },
    { ...PROTOCOLS.find((p) => p.id === "box-breathing")!, icon: Target, color: "focus", img: FOCUS_IMG },
  ];

  return (
    <div className="pb-24 lg:pt-16 lg:pb-8">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden" style={{ minHeight: "420px" }}>
        <div className="absolute inset-0">
          <img
            src={HERO_IMG}
            alt=""
            className="w-full h-full object-cover opacity-40"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        </div>

        <motion.div
          className="relative container pt-12 pb-16 lg:pt-20 lg:pb-24"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
            <Wind className="w-5 h-5 text-calm" />
            <span className="text-sm font-medium text-calm tracking-widest uppercase">BreathFlow</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-display text-4xl lg:text-6xl text-foreground leading-tight mb-4 max-w-2xl"
          >
            Your Clinical Breathwork Companion
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed"
          >
            Evidence-based breathing protocols inspired by the Spire Stone methodology.
            Guide your clients through calm, focus, and tension-reduction exercises
            with real-time visual pacing.
          </motion.p>

          <motion.div variants={fadeUp}>
            <Link
              href="/protocols"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-calm text-background font-medium hover:brightness-110 transition-all duration-300 shadow-lg shadow-calm/20"
            >
              Start a Session
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <motion.section
        className="container -mt-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <div className="glass-panel rounded-2xl p-5 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Flame className="w-4 h-4 text-focus" />
              <span className="font-mono text-2xl font-semibold text-foreground">
                {streaks.current}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">Day Streak</span>
          </div>
          <div className="text-center border-x border-white/5">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Calendar className="w-4 h-4 text-calm" />
              <span className="font-mono text-2xl font-semibold text-foreground">
                {todayMinutes}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">Mins Today</span>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <TrendingUp className="w-4 h-4 text-tense" />
              <span className="font-mono text-2xl font-semibold text-foreground">
                {sessions.length}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">Total Sessions</span>
          </div>
        </div>
      </motion.section>

      {/* Quick Start Boosts */}
      <section className="container mb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl text-foreground">Quick Boosts</h2>
          <Link href="/protocols" className="text-sm text-calm hover:underline">
            View All
          </Link>
        </div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {quickProtocols.map((protocol) => (
            <motion.div key={protocol.id} variants={fadeUp}>
              <Link href={`/session/${protocol.id}`}>
                <div className="group relative overflow-hidden rounded-2xl glass-panel hover:border-white/15 transition-all duration-300">
                  <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity">
                    <img src={protocol.img} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative p-5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                      style={{
                        background: `var(--color-${protocol.color})20`,
                      }}
                    >
                      <protocol.icon
                        className="w-5 h-5"
                        style={{ color: `var(--color-${protocol.color})` }}
                      />
                    </div>
                    <h3 className="font-display text-lg text-foreground mb-1">
                      {protocol.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {protocol.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-mono">{protocol.recommendedDuration} min</span>
                      <span>·</span>
                      <span className="font-mono">{protocol.bpmTarget} BPM</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="container mb-10">
        <h2 className="font-display text-xl text-foreground mb-5">
          Inspired by Spire Stone
        </h2>
        <div className="glass-panel rounded-2xl p-6">
          <p className="text-muted-foreground leading-relaxed mb-4">
            The Spire Stone was a pioneering wearable that tracked breathing patterns to detect
            three mental states: <span className="text-calm font-medium">Calm</span>,{" "}
            <span className="text-focus font-medium">Focus</span>, and{" "}
            <span className="text-tense font-medium">Tense</span>. Though the hardware is no
            longer manufactured, BreathFlow preserves its core methodology.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Spire compared your breathing rate and consistency to your personal baseline.
            Breathing slower meant calm. Breathing at your baseline with high consistency meant
            focus. Breathing faster and erratically meant tension. BreathFlow uses these same
            principles to guide your clients through evidence-based protocols.
          </p>
          <div className="grid grid-cols-3 gap-3 mt-5">
            {[
              { label: "Calm", desc: "Slower than baseline", color: "calm" },
              { label: "Focus", desc: "At baseline, consistent", color: "focus" },
              { label: "Tense", desc: "Faster, erratic", color: "tense" },
            ].map((state) => (
              <div
                key={state.label}
                className="text-center p-3 rounded-xl"
                style={{ background: `var(--color-${state.color})10` }}
              >
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-2"
                  style={{ background: `var(--color-${state.color})` }}
                />
                <span className="text-sm font-medium text-foreground block">{state.label}</span>
                <span className="text-xs text-muted-foreground">{state.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
