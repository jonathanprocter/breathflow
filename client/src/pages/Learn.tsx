/*
 * Learn Page - Breathwork science, Spire methodology, clinical guidance
 * Design: Organic Biomorphism - glass panels, editorial layout
 */

import { motion } from "framer-motion";
import { BookOpen, Brain, Heart, Activity, Wind, Target, Zap, ChevronDown } from "lucide-react";
import Navigation from "@/components/Navigation";
import { useState } from "react";

const CALM_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/calm-state-P9AXPMwwfEDFqczRmZYHbt.webp";
const FOCUS_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/focus-state-6DxVvJfbkKyr7kQGk26Ed2.webp";
const TENSE_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/tense-state-E29LD2NMufjZ23gnsVtgTP.webp";

interface AccordionItemProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function AccordionItem({ title, icon, children, defaultOpen = false }: AccordionItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 p-5 text-left hover:bg-white/[0.02] transition-colors"
      >
        {icon}
        <span className="font-display text-lg text-foreground flex-1">{title}</span>
        <ChevronDown
          className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed space-y-3">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export default function Learn() {
  return (
    <div className="min-h-screen pb-24 lg:pt-16 lg:pb-8">
      <Navigation />

      <div className="container pt-8 lg:pt-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl lg:text-5xl text-foreground mb-3">
            Learn
          </h1>
          <p className="text-muted-foreground max-w-lg mb-8">
            Understand the science behind breathwork and how BreathFlow applies
            the Spire Stone methodology for clinical practice.
          </p>
        </motion.div>

        {/* Three States */}
        <motion.section
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="font-display text-xl text-foreground mb-4">The Three Breath States</h2>
          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            The Spire Stone identified three primary mental states through breathing pattern analysis.
            Each state has distinct respiratory signatures that BreathFlow helps you recognize and shift.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                state: "Calm",
                img: CALM_IMG,
                color: "calm",
                icon: <Wind className="w-5 h-5" />,
                bpm: "< 80% of baseline",
                pattern: "Slow, deep, rhythmic",
                description:
                  "Breathing significantly slower than your personal baseline. The parasympathetic nervous system is dominant, cortisol is low, and the body is in a restorative state. Spire detected this when breathing rate dropped 20%+ below baseline.",
                clinical:
                  "Ideal for anxiety reduction, PTSD processing, sleep preparation, and general stress management. The 4-7-8 and Deep Calm protocols target this state.",
              },
              {
                state: "Focus",
                img: FOCUS_IMG,
                color: "focus",
                icon: <Target className="w-5 h-5" />,
                bpm: "90-115% of baseline",
                pattern: "Steady, consistent, moderate",
                description:
                  "Breathing at or near your baseline with high consistency (low variability between breaths). The autonomic nervous system is balanced. Spire detected this when breathing was within 15% of baseline with >70% consistency.",
                clinical:
                  "Supports cognitive tasks, therapeutic engagement, mindfulness practice, and sustained attention. Box Breathing and Coherent Breathing protocols target this state.",
              },
              {
                state: "Tense",
                img: TENSE_IMG,
                color: "tense",
                icon: <Zap className="w-5 h-5" />,
                bpm: "> 120% of baseline",
                pattern: "Fast, shallow, erratic",
                description:
                  "Breathing faster and more erratically than baseline. The sympathetic nervous system is activated, cortisol and adrenaline are elevated. Spire detected this when breathing rate exceeded 120% of baseline with <50% consistency.",
                clinical:
                  "Indicates stress response activation. The Tension Release and Physiological Sigh protocols are designed to rapidly shift from this state. Critical for panic disorder, acute anxiety, and trauma responses.",
              },
            ].map((item) => (
              <div key={item.state} className="glass-panel rounded-2xl overflow-hidden">
                <div className="relative h-32 overflow-hidden">
                  <img src={item.img} alt={item.state} className="w-full h-full object-cover opacity-40" />
                  <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: `var(--color-${item.color})20`, color: `var(--color-${item.color})` }}
                    >
                      {item.icon}
                    </div>
                    <span className="font-display text-lg text-foreground">{item.state}</span>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full" style={{ background: `var(--color-${item.color})15`, color: `var(--color-${item.color})` }}>
                      {item.bpm}
                    </span>
                    <span className="text-xs text-muted-foreground">{item.pattern}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                  <div className="pt-2 border-t border-white/5">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      <span className="text-foreground font-medium">Clinical Use: </span>
                      {item.clinical}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Science Accordion */}
        <motion.section
          className="space-y-3 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-display text-xl text-foreground mb-4">The Science</h2>

          <AccordionItem
            title="The Spire Stone Algorithm"
            icon={<Activity className="w-5 h-5 text-calm" />}
            defaultOpen
          >
            <p>
              The Spire Stone used a piezoelectric sensor clipped to the waistband to detect
              torso expansion and contraction during breathing. Its core algorithm (the "Inspire
              Framework") processed this signal through several stages:
            </p>
            <p>
              <strong className="text-foreground">Signal Processing:</strong> Raw sensor data was
              filtered using Biquad and FIR filters, then smoothed with Savitzky-Golay algorithms
              to extract clean breath cycles from body movement noise.
            </p>
            <p>
              <strong className="text-foreground">Breath Cycle Detection:</strong> The algorithm
              identified individual inhale/exhale cycles by detecting peaks and troughs in the
              filtered signal, measuring amplitude, duration, and inter-breath intervals.
            </p>
            <p>
              <strong className="text-foreground">Baseline Calibration:</strong> Over the first
              few days of use, Spire built a personal baseline for each user — their typical
              breathing rate (averaging ~14.2 BPM), inhale duration (~1.5s), and exhale duration
              (~1.4s). All state classifications were relative to this personal baseline.
            </p>
            <p>
              <strong className="text-foreground">State Classification:</strong> By comparing
              real-time breathing to the personal baseline, Spire classified mental state. The
              key metrics were: breathing rate ratio (current/baseline) and breath consistency
              (how uniform successive breaths were).
            </p>
          </AccordionItem>

          <AccordionItem
            title="Vagus Nerve & Parasympathetic Activation"
            icon={<Brain className="w-5 h-5 text-focus" />}
          >
            <p>
              Slow, deep breathing activates the vagus nerve — the longest cranial nerve that
              connects the brainstem to the heart, lungs, and gut. When stimulated, it triggers
              the parasympathetic "rest and digest" response.
            </p>
            <p>
              Extended exhales are particularly powerful because they increase vagal tone. This
              is why protocols like 4-7-8 breathing (where the exhale is twice the inhale) are
              so effective for anxiety reduction. The exhale phase literally tells your nervous
              system to calm down.
            </p>
            <p>
              Heart Rate Variability (HRV) — the variation in time between heartbeats — is the
              gold standard measure of vagal tone. Higher HRV indicates better stress resilience.
              Breathing at 5-6 breaths per minute (coherent breathing) has been shown to maximize
              HRV in most adults.
            </p>
          </AccordionItem>

          <AccordionItem
            title="Resonance Frequency Breathing"
            icon={<Heart className="w-5 h-5 text-tense" />}
          >
            <p>
              Every person has a "resonance frequency" — a specific breathing rate (typically
              4.5-6.5 BPM) where heart rate, blood pressure, and respiration synchronize. At
              this rate, the baroreflex system operates at peak efficiency.
            </p>
            <p>
              Coherent Breathing at 5 BPM (6-second inhale, 6-second exhale) approximates the
              resonance frequency for most adults. Research by Lehrer and Gevirtz (2014) showed
              that regular practice at resonance frequency improves autonomic function, reduces
              anxiety, and enhances emotional regulation.
            </p>
            <p>
              For clinical applications, biofeedback can identify each client's exact resonance
              frequency. BreathFlow's Coherent Breathing protocol provides a strong starting
              point that can be adjusted based on individual response.
            </p>
          </AccordionItem>

          <AccordionItem
            title="Clinical Applications"
            icon={<BookOpen className="w-5 h-5 text-calm" />}
          >
            <p>
              <strong className="text-foreground">Anxiety Disorders:</strong> The 4-7-8 and Deep
              Calm protocols directly counter the hyperventilation pattern common in anxiety. The
              extended exhale activates the parasympathetic brake, reducing sympathetic arousal.
            </p>
            <p>
              <strong className="text-foreground">PTSD & Trauma:</strong> Controlled breathing
              provides a somatic anchor during trauma processing. The Physiological Sigh protocol
              offers the fastest known method for real-time stress reduction during difficult
              therapeutic moments.
            </p>
            <p>
              <strong className="text-foreground">ADHD & Focus:</strong> Box Breathing's equal
              phases create a metronome-like rhythm that supports sustained attention. The
              predictable pattern gives the mind a single point of focus.
            </p>
            <p>
              <strong className="text-foreground">Insomnia:</strong> The 4-7-8 technique was
              specifically developed as a sleep aid. The breath hold increases CO2, which
              promotes drowsiness, while the long exhale activates the sleep-promoting
              parasympathetic system.
            </p>
            <p>
              <strong className="text-foreground">Pain Management:</strong> Slow breathing at
              resonance frequency has been shown to modulate pain perception through vagal
              afferent pathways. Deep Calm and Coherent Breathing are most applicable.
            </p>
          </AccordionItem>
        </motion.section>

        {/* Spire Legacy */}
        <motion.section
          className="glass-panel rounded-2xl p-6 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-display text-xl text-foreground mb-3">The Spire Stone Legacy</h2>
          <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
            <p>
              The Spire Stone was created by Neema Moraveji at Stanford's Calming Technology Lab.
              It was one of the first wearables to focus specifically on breathing awareness rather
              than step counting or heart rate monitoring. The device tracked respiratory patterns
              throughout the day and gently notified users when they were in a tense state.
            </p>
            <p>
              Though the hardware is no longer manufactured, the methodology it pioneered — using
              personal breathing baselines to classify mental states and guide interventions — remains
              scientifically sound and clinically valuable. BreathFlow preserves this approach in a
              software-only format that requires no special hardware.
            </p>
            <p>
              The key insight from Spire was that <em className="text-foreground">awareness of breathing
              patterns is itself therapeutic</em>. Simply knowing that you're breathing tensely — and
              having a tool to guide you back to calm — creates a powerful feedback loop for
              self-regulation.
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
