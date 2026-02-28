/*
 * BreathOrb - Central animated breathing visualization
 * Design: Organic Biomorphism - a glowing sphere that expands/contracts with breath
 * Inspired by Spire's visual breath pacer ball
 * Uses layered radial gradients, box-shadows, and framer-motion for organic feel
 */

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface BreathOrbProps {
  phase: "inhale" | "hold" | "exhale" | "holdAfterExhale" | "idle";
  inhaleTime: number;
  holdTime: number;
  exhaleTime: number;
  holdAfterExhale: number;
  isActive: boolean;
  stateColor?: string;
  size?: number;
}

export default function BreathOrb({
  phase,
  inhaleTime,
  holdTime,
  exhaleTime,
  holdAfterExhale,
  isActive,
  stateColor = "#2dd4a8",
  size = 280,
}: BreathOrbProps) {
  const [scale, setScale] = useState(0.55);

  useEffect(() => {
    if (!isActive) {
      setScale(0.55);
      return;
    }
    switch (phase) {
      case "inhale":
        setScale(1);
        break;
      case "hold":
        setScale(1);
        break;
      case "exhale":
        setScale(0.55);
        break;
      case "holdAfterExhale":
        setScale(0.55);
        break;
      default:
        setScale(0.55);
    }
  }, [phase, isActive]);

  const getDuration = () => {
    switch (phase) {
      case "inhale": return inhaleTime;
      case "hold": return holdTime;
      case "exhale": return exhaleTime;
      case "holdAfterExhale": return holdAfterExhale;
      default: return 2;
    }
  };

  const phaseLabel = () => {
    if (!isActive) return "Ready";
    switch (phase) {
      case "inhale": return "Inhale";
      case "hold": return "Hold";
      case "exhale": return "Exhale";
      case "holdAfterExhale": return "Hold";
      default: return "Ready";
    }
  };

  const dur = getDuration();
  const orbSize = size * 0.65;
  const ease = phase === "inhale"
    ? [0.25, 0.1, 0.25, 1.0] as [number, number, number, number]
    : phase === "exhale"
    ? [0.42, 0, 0.58, 1] as [number, number, number, number]
    : "easeInOut" as const;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Ambient pulse ring 1 - outermost */}
      <motion.div
        className="absolute rounded-full"
        animate={{
          scale: isActive ? scale * 1.3 : 0.8,
          opacity: isActive ? 0.15 : 0.05,
        }}
        transition={{ duration: dur, ease }}
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${stateColor}18 0%, ${stateColor}08 40%, transparent 70%)`,
        }}
      />

      {/* Ambient pulse ring 2 */}
      <motion.div
        className="absolute rounded-full"
        animate={{
          scale: isActive ? scale * 1.15 : 0.75,
          opacity: isActive ? 0.25 : 0.08,
        }}
        transition={{ duration: dur, ease, delay: 0.05 }}
        style={{
          width: size * 0.88,
          height: size * 0.88,
          background: `radial-gradient(circle, ${stateColor}25 0%, ${stateColor}10 50%, transparent 75%)`,
        }}
      />

      {/* Soft outer glow */}
      <motion.div
        className="absolute rounded-full"
        animate={{
          scale: isActive ? scale * 1.05 : 0.7,
          opacity: isActive ? 0.4 : 0.12,
        }}
        transition={{ duration: dur, ease }}
        style={{
          width: orbSize * 1.3,
          height: orbSize * 1.3,
          background: `radial-gradient(circle, ${stateColor}35 0%, ${stateColor}15 50%, transparent 80%)`,
          filter: "blur(8px)",
        }}
      />

      {/* Main orb body */}
      <motion.div
        className="absolute rounded-full"
        animate={{ scale }}
        transition={{ duration: dur, ease }}
        style={{
          width: orbSize,
          height: orbSize,
          background: `
            radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, ${stateColor}dd 0%, ${stateColor}99 35%, ${stateColor}55 60%, ${stateColor}22 80%, transparent 100%)
          `,
          boxShadow: `
            0 0 40px ${stateColor}50,
            0 0 80px ${stateColor}30,
            0 0 120px ${stateColor}15,
            inset 0 0 30px ${stateColor}40,
            inset 0 -10px 30px ${stateColor}20
          `,
        }}
      />

      {/* Inner specular highlight */}
      <motion.div
        className="absolute rounded-full"
        animate={{ scale: scale * 0.92, opacity: isActive ? 0.35 : 0.2 }}
        transition={{ duration: dur, ease }}
        style={{
          width: orbSize * 0.5,
          height: orbSize * 0.5,
          top: size * 0.28,
          left: size * 0.32,
          background: `radial-gradient(circle at 45% 40%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.1) 30%, transparent 60%)`,
          filter: "blur(4px)",
        }}
      />

      {/* Phase label */}
      <motion.div
        className="absolute flex flex-col items-center z-10"
        animate={{ opacity: 1 }}
      >
        <motion.span
          key={phase}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3 }}
          className="font-display text-2xl text-white/90 tracking-wide drop-shadow-lg"
        >
          {phaseLabel()}
        </motion.span>
      </motion.div>

      {/* Breathing ring indicator */}
      {isActive && (
        <svg
          className="absolute"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(-90deg)" }}
        >
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 8}
            fill="none"
            stroke={stateColor}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray={`${Math.PI * (size - 16)}`}
            initial={{
              strokeDashoffset: Math.PI * (size - 16),
              opacity: 0.3,
            }}
            animate={{
              strokeDashoffset:
                phase === "inhale" || phase === "hold"
                  ? 0
                  : Math.PI * (size - 16),
              opacity: 0.3,
            }}
            transition={{ duration: dur, ease }}
          />
        </svg>
      )}
    </div>
  );
}
