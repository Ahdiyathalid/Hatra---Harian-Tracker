"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";

interface CinematicSplashProps {
  onComplete: () => void;
}

export default function CinematicSplash({ onComplete }: CinematicSplashProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(12px)" }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#060911] text-white"
    >
      {/* Colorful Cinematic Mesh Aurora */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 35, 0],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-gradient-to-tr from-sky-500/35 via-cyan-400/25 to-emerald-400/30 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.1, 0.95, 1.1],
          rotate: [0, -30, 0],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-gradient-to-bl from-violet-600/35 via-indigo-500/25 to-sky-400/25 blur-3xl"
      />

      {/* Animated Morphing Brand Emblem */}
      <div className="relative flex items-center justify-center">
        <motion.svg
          width="136"
          height="136"
          viewBox="0 0 136 136"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="splashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>

          {/* Outer Halo */}
          <motion.circle
            cx="68"
            cy="68"
            r="56"
            fill="none"
            stroke="url(#splashGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, rotate: -90 }}
            animate={{ pathLength: 1, rotate: 270 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "68px 68px" }}
          />

          {/* Inner Glass Circle */}
          <motion.circle
            cx="68"
            cy="68"
            r="43"
            fill="rgba(255,255,255,0.04)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />

          {/* Monogram H */}
          <motion.path
            d="M52 48V88M84 48V88M52 68H84"
            stroke="#FFFFFF"
            strokeWidth="5.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.45, ease: "easeOut" }}
          />
        </motion.svg>
      </div>

      {/* Staggered Brand Typography */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 text-center"
      >
        <h1 className="bg-gradient-to-r from-white via-sky-200 to-emerald-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          HaTra
        </h1>
        <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.28em] text-slate-400">
          Harian Tracker • Personal Life OS
        </p>
      </motion.div>

      {/* Subtle Progress Beam */}
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 140, opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.4, ease: "easeInOut" }}
        className="mt-8 h-1 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-violet-400"
      />
    </motion.div>
  );
}
