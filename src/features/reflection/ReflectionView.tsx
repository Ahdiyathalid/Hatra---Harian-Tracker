"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlarmClock, Feather, SunMedium, CheckCircle, Sparkles } from "lucide-react";
import { JournalEntry, MoodType, TodoItem, WakeLog } from "@/types/hatra";
import { getTodayISO } from "@/lib/storage";

interface ReflectionViewProps {
  nickname: string;
  targetWakeTime: string;
  wakeLogs: WakeLog[];
  journals: JournalEntry[];
  topTodos: TodoItem[];
  onCheckInWakeUp: (log: WakeLog) => void;
  onAddJournal: (entry: JournalEntry) => void;
}

export default function ReflectionView({
  nickname,
  targetWakeTime,
  wakeLogs,
  journals,
  topTodos,
  onCheckInWakeUp,
  onAddJournal,
}: ReflectionViewProps) {
  const today = getTodayISO();
  const todayWake = wakeLogs.find((w) => w.date === today);

  // Wake Up Check-In State
  const now = new Date();
  const defaultCurrentHHMM = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
  const [actualWakeInput, setActualWakeInput] = useState(defaultCurrentHHMM);

  // Journal State
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [mood, setMood] = useState<MoodType>("tenang");
  const [energyLevel, setEnergyLevel] = useState(4);
  const [gratitudeNote, setGratitudeNote] = useState("");

  const handleWakeCheckIn = () => {
    const [tH, tM] = targetWakeTime.split(":").map(Number);
    const [aH, aM] = actualWakeInput.split(":").map(Number);
    const targetTotal = tH * 60 + tM;
    const actualTotal = aH * 60 + aM;
    const delta = actualTotal - targetTotal;

    let status: "early" | "on_time" | "late" = "on_time";
    if (delta < -5) status = "early";
    else if (delta > 10) status = "late";

    onCheckInWakeUp({
      id: `wg-${Date.now()}`,
      date: today,
      targetTime: targetWakeTime,
      actualTime: actualWakeInput,
      deltaMinutes: delta,
      status,
    });
  };

  const handleCreateJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalContent.trim()) return;
    onAddJournal({
      id: `jr-${Date.now()}`,
      title: journalTitle.trim() || `Refleksi Harian ${nickname}`,
      content: journalContent.trim(),
      mood,
      energyLevel,
      gratitudeNote: gratitudeNote.trim() || undefined,
      date: today,
    });
    setJournalTitle("");
    setJournalContent("");
    setGratitudeNote("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* LEFT: WAKE-UP REMINDER & MORNING ANCHOR (5 cols) */}
      <section className="bento-card rounded-3xl p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Pengingat Bangun</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Disiplin pagi menentukan kualitas harimu
            </p>
          </div>
          <AlarmClock className="h-5 w-5 text-amber-500" />
        </div>

        <div className="mt-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
            Target Jadwal Bangun
          </span>
          <p className="mt-1 font-mono text-3xl font-extrabold">{targetWakeTime}</p>

          {!todayWake ? (
            <div className="mt-4 space-y-2.5">
              <label className="block text-xs font-semibold">
                Jam bangun aktual hari ini:
              </label>
              <div className="flex gap-2">
                <input
                  type="time"
                  value={actualWakeInput}
                  onChange={(e) => setActualWakeInput(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/70"
                />
                <button
                  type="button"
                  onClick={handleWakeCheckIn}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Check-In
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-500">
              <CheckCircle className="h-4 w-4" />
              Tercatat bangun pukul {todayWake.actualTime} (
              {todayWake.deltaMinutes <= 0
                ? `${Math.abs(todayWake.deltaMinutes)} mnt lebih awal`
                : `+${todayWake.deltaMinutes} mnt`}
              )
            </div>
          )}
        </div>

        {/* Morning Brief Anchor */}
        <div className="mt-5 rounded-2xl border border-slate-200/70 bg-white/40 p-4 dark:border-white/10 dark:bg-slate-900/40">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sky-500">
            <SunMedium className="h-4 w-4" />
            Morning Anchor • Fokus Utama {nickname}
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {topTodos.slice(0, 3).map((t) => (
              <li key={t.id} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                <span className={t.completed ? "line-through opacity-60" : ""}>{t.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* RIGHT: DAILY JOURNALING & MOOD REFLECTION (7 cols) */}
      <section className="bento-card rounded-3xl p-6 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Daily Journaling</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ruang tenang untuk menjernihkan pikiran dan mengevaluasi diri
            </p>
          </div>
          <Feather className="h-5 w-5 text-sky-500" />
        </div>

        <form onSubmit={handleCreateJournal} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              placeholder="Judul catatan (opsional)"
              className="rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
            />
            <div className="flex items-center gap-2">
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as MoodType)}
                className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2.5 text-xs font-semibold outline-none dark:border-white/10 dark:bg-slate-900/60"
              >
                <option value="tenang">Mood: Tenang</option>
                <option value="fokus">Mood: Fokus</option>
                <option value="bersemangat">Mood: Bersemangat</option>
                <option value="reflektif">Mood: Reflektif</option>
                <option value="lelah">Mood: Lelah</option>
              </select>
              <select
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2.5 font-mono text-xs font-semibold outline-none dark:border-white/10 dark:bg-slate-900/60"
              >
                <option value={5}>Energi 5/5</option>
                <option value={4}>Energi 4/5</option>
                <option value={3}>Energi 3/5</option>
                <option value={2}>Energi 2/5</option>
                <option value={1}>Energi 1/5</option>
              </select>
            </div>
          </div>

          <textarea
            rows={3}
            value={journalContent}
            onChange={(e) => setJournalContent(e.target.value)}
            placeholder={`Apa pelajaran atau hal berharga yang kamu alami hari ini, ${nickname}?`}
            className="w-full rounded-2xl border border-slate-200/80 bg-white/60 p-3.5 text-xs leading-relaxed outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={gratitudeNote}
              onChange={(e) => setGratitudeNote(e.target.value)}
              placeholder="1 hal yang disyukuri hari ini..."
              className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow"
            >
              Simpan Jurnal
            </button>
          </div>
        </form>

        {/* Journal Archive */}
        <div className="mt-6 space-y-3">
          {journals.map((j) => (
            <article
              key={j.id}
              className="rounded-2xl border border-slate-200/70 bg-white/40 p-4 dark:border-white/10 dark:bg-slate-900/40"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">{j.title}</h3>
                <span className="font-mono text-[11px] text-slate-400">{j.date}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-sky-500">
                <span>Mood: {j.mood}</span>
                <span>•</span>
                <span>Energi: {j.energyLevel}/5</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {j.content}
              </p>
              {j.gratitudeNote && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-500">
                  <Sparkles className="h-3.5 w-3.5" />
                  Syukur: {j.gratitudeNote}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
