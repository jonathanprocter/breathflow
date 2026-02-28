/*
 * Protocols Page - Browse all breathing protocols
 * Design: Organic Biomorphism - glass cards, flowing layout
 */

import { motion } from "framer-motion";
import { Link } from "wouter";
import { Wind, Target, Zap, ArrowRight, Clock, Activity } from "lucide-react";
import Navigation from "@/components/Navigation";
import { PROTOCOLS } from "@/lib/breathwork";

const WAVE_BG = "https://d2xsxph8kpxj0f.cloudfront.net/114222369/j3tLXLgNgxUbncgXGpFnVH/breath-wave-bg-PxUYmRYTmPSHygymRvvxdi.webp";

const categoryMeta = {
  calm: { label: "Calm", icon: Wind, color: "calm", desc: "Activate your parasympathetic nervous system" },
  focus: { label: "Focus", icon: Target, color: "focus", desc: "Sharpen concentration and mental clarity" },
  "tense-reduction": { label: "Tension Release", icon: Zap, color: "tense", desc: "Rapidly reduce stress and tension" },
};

export default function Protocols() {
  const categories = ["calm", "focus", "tense-reduction"] as const;

  return (
    <div className="min-h-screen pb-24 lg:pt-16 lg:pb-8">
      <Navigation />

      {/* Header */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={WAVE_BG} alt="" className="w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 to-background" />
        </div>
        <div className="relative container pt-8 pb-10 lg:pt-16 lg:pb-14">
          <motion.h1
            className="font-display text-3xl lg:text-5xl text-foreground mb-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Breathing Protocols
          </motion.h1>
          <motion.p
            className="text-muted-foreground max-w-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Evidence-based techniques derived from Spire Stone's breathwork methodology
            and clinical respiratory research.
          </motion.p>
        </div>
      </section>

      {/* Protocol Categories */}
      <div className="container space-y-10">
        {categories.map((cat) => {
          const meta = categoryMeta[cat];
          const Icon = meta.icon;
          const protocols = PROTOCOLS.filter((p) => p.category === cat);

          return (
            <motion.section
              key={cat}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `var(--color-${meta.color})20` }}
                >
                  <Icon className="w-4 h-4" style={{ color: `var(--color-${meta.color})` }} />
                </div>
                <div>
                  <h2 className="font-display text-xl text-foreground">{meta.label}</h2>
                  <p className="text-xs text-muted-foreground">{meta.desc}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {protocols.map((protocol) => (
                  <Link key={protocol.id} href={`/session/${protocol.id}`}>
                    <div className="group glass-panel rounded-2xl p-5 hover:border-white/15 transition-all duration-300">
                      <h3 className="font-display text-lg text-foreground mb-2 group-hover:text-calm transition-colors">
                        {protocol.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                        {protocol.description}
                      </p>

                      {/* Breath pattern visualization */}
                      <div className="flex items-center gap-1 mb-4">
                        {protocol.inhaleTime > 0 && (
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 rounded-full"
                              style={{
                                width: `${protocol.inhaleTime * 12}px`,
                                background: `var(--color-${meta.color})60`,
                              }}
                            />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {protocol.inhaleTime}s
                            </span>
                          </div>
                        )}
                        {protocol.holdTime > 0 && (
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 rounded-full border-2 border-dashed"
                              style={{
                                width: `${protocol.holdTime * 12}px`,
                                borderColor: `var(--color-${meta.color})40`,
                              }}
                            />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {protocol.holdTime}s
                            </span>
                          </div>
                        )}
                        {protocol.exhaleTime > 0 && (
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 rounded-full"
                              style={{
                                width: `${protocol.exhaleTime * 12}px`,
                                background: `var(--color-${meta.color})30`,
                              }}
                            />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {protocol.exhaleTime}s
                            </span>
                          </div>
                        )}
                        {protocol.holdAfterExhale > 0 && (
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 rounded-full border-2 border-dashed"
                              style={{
                                width: `${protocol.holdAfterExhale * 12}px`,
                                borderColor: `var(--color-${meta.color})20`,
                              }}
                            />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {protocol.holdAfterExhale}s
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {protocol.recommendedDuration} min
                          </span>
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            {protocol.bpmTarget} BPM
                          </span>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-muted-foreground group-hover:text-calm group-hover:translate-x-1 transition-all"
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}
