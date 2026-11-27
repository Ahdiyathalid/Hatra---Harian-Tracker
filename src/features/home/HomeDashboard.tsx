"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Flame,
  BookOpen,
  Smartphone,
  CheckCircle2,
  AlarmClock,
  GraduationCap,
  Feather,
  ArrowUpRight,
} from "lucide-react";
import { HaTraState, NavTab } from "@/types/hatra";
import { calculateHarmonyMetrics, getCompanionInsight } from "@/lib/companion";
import { getTodayISO } from "@/lib/storage";

interface HomeDashboardProps {
  state: HaTraState;
  onNavigate: (tab: NavTab) => void;
}

export default function HomeDashboard({ state, onNavigate }: HomeDashboardProps) {
  const harmony = calculateHarmonyMetrics(state);
  const companion = getCompanionInsight(state);
  const today = getTodayISO();

  const completedTodos = state.todos.filter((t) => t.completed).length;
  const totalTodos = state.todos.length;
  const latestWorkout = state.workouts[0];
  const readingBook = state.books.find((b) => b.status === "reading") || state.books[0];

  const limit = state.profile?.dailyScreenLimitMins || 180;
  const usedScreenMins = state.screenTimeLogs
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutesUsed, 0);
  const screenPercent = Math.min(100, Math.round((usedScreenMins / limit) * 100));

  const todayWake = state.wakeLogs.find((w) => w.date === today);
  const avgLearning =
    state.learningTopics.length > 0
      ? Math.round(
          state.learningTopics.reduce((acc, t) => acc + t.progressPercent, 0) /
            state.learningTopics.length
        )
      : 0;

  // SVG Ring circumference calculations
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (harmony.overallHarmony / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-4"
    >
      {/* ROW 1: Contextual Companion Engine + Anti-Mainstream HaTra Harmony Ring */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Companion Greeting Bento (7 cols) */}
        <div className="bento-card relative overflow-hidden rounded-3xl p-6 lg:col-span-7">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-sky-500/20 to-emerald-500/20 blur-2xl" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            HaTra Daily Companion
          </div>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {companion.greeting}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {companion.message}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/50 p-3.5 dark:border-white/10 dark:bg-slate-900/50">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              💡 <span className="font-semibold">Saran Langkah:</span>{" "}
              {companion.actionSuggestion}
            </p>
          </div>
        </div>

        {/* HaTra Harmony Ring Bento (5 cols) */}
        <div className="bento-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold tracking-tight">HaTra Harmony Index</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Keseimbangan 4 Pilar Harian
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-500">LIVE</span>
          </div>

          <div className="my-3 flex items-center gap-5">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90 transform" viewBox="0 0 152 152">
                <defs>
                  <linearGradient id="harmonyRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="50%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                <circle
                  cx="76"
                  cy="76"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="11"
                  fill="transparent"
                  className="text-slate-200/70 dark:text-slate-800"
                />
                <motion.circle
                  cx="76"
                  cy="76"
                  r={radius}
                  stroke="url(#harmonyRingGrad)"
                  strokeWidth="11"
                  strokeLinecap="round"
                  fill="transparent"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono text-3xl font-extrabold">
                  {harmony.overallHarmony}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Skor
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              <PillarBar label="Fisik" value={harmony.physicalScore} color="bg-emerald-500" />
              <PillarBar label="Kognitif" value={harmony.cognitiveScore} color="bg-sky-500" />
              <PillarBar label="Disiplin" value={harmony.disciplineScore} color="bg-amber-500" />
              <PillarBar
                label="Kontrol Diri"
                value={harmony.selfControlScore}
                color="bg-violet-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Asymmetrical Bento Summary Grid Across All 7 Trackers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {/* Olahraga (Lari / Sepeda / Renang) - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("activity")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <Flame className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Olahraga Terakhir
          </p>
          {latestWorkout ? (
            <>
              <h4 className="mt-1 text-lg font-extrabold capitalize">
                {latestWorkout.sportType} •{" "}
                <span className="font-mono text-emerald-500">
                  {latestWorkout.distanceKm} km
                </span>
              </h4>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                {latestWorkout.durationMins} mnt • {latestWorkout.paceOrSpeed}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm font-semibold">Belum ada sesi tercatat</p>
          )}
        </motion.div>

        {/* To-Do List - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("activity")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs font-bold text-sky-500">
              {completedTodos}/{totalTodos}
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            To-Do Harian
          </p>
          <h4 className="mt-1 text-lg font-extrabold">
            {totalTodos - completedTodos === 0
              ? "Semua Tugas Tuntas!"
              : `${totalTodos - completedTodos} Tugas Tersisa`}
          </h4>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{
                width: `${totalTodos > 0 ? (completedTodos / totalTodos) * 100 : 0}%`,
              }}
            />
          </div>
        </motion.div>

        {/* Screen Time Manager - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("focus")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-500">
              <Smartphone className="h-5 w-5" />
            </span>
            <span
              className={`font-mono text-xs font-bold ${
                screenPercent > 85 ? "text-rose-500" : "text-violet-500"
              }`}
            >
              {usedScreenMins}/{limit}m
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Jam Bermain HP
          </p>
          <h4 className="mt-1 text-lg font-extrabold">
            {Math.max(0, limit - usedScreenMins)} Menit Tersisa
          </h4>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                screenPercent > 85 ? "bg-rose-500" : "bg-violet-500"
              }`}
              style={{ width: `${screenPercent}%` }}
            />
          </div>
        </motion.div>

        {/* Baca Buku - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("focus")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <BookOpen className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bacaan Aktif
          </p>
          {readingBook ? (
            <>
              <h4 className="mt-1 truncate text-base font-extrabold">{readingBook.title}</h4>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Hal. {readingBook.currentPage} / {readingBook.totalPages} (
                {Math.round((readingBook.currentPage / readingBook.totalPages) * 100)}%)
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm font-semibold">Tambah buku bacaan</p>
          )}
        </motion.div>

        {/* Progres Belajar - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("focus")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-500">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs font-bold text-cyan-500">{avgLearning}%</span>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Progres Belajar
          </p>
          <h4 className="mt-1 truncate text-base font-extrabold">
            {state.learningTopics[0]?.topic || "Belum ada topik belajar"}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {state.learningTopics.length} topik aktif dipantau
          </p>
        </motion.div>

        {/* Pengingat Bangun & Journaling - 4 cols */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => onNavigate("reflection")}
          className="bento-card cursor-pointer rounded-3xl p-5 lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
              <AlarmClock className="h-5 w-5" />
            </span>
            <Feather className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bangun Pagi & Jurnal
          </p>
          <h4 className="mt-1 font-mono text-lg font-extrabold">
            {todayWake ? `Bangun ${todayWake.actualTime}` : `Target ${state.profile?.targetWakeTime}`}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {state.journals.length} catatan refleksi tersimpan
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

function PillarBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-semibold">
        <span>{label}</span>
        <span className="font-mono">{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
