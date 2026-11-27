"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Footprints,
  Bike,
  Waves,
  Flame,
} from "lucide-react";
import {
  SportType,
  TodoCategory,
  TodoItem,
  WorkoutSession,
} from "@/types/hatra";
import { getTodayISO } from "@/lib/storage";

interface ActivityViewProps {
  nickname: string;
  todos: TodoItem[];
  workouts: WorkoutSession[];
  onAddTodo: (todo: TodoItem) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onAddWorkout: (workout: WorkoutSession) => void;
}

export default function ActivityView({
  nickname,
  todos,
  workouts,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onAddWorkout,
}: ActivityViewProps) {
  // To-Do State
  const [todoTitle, setTodoTitle] = useState("");
  const [todoCategory, setTodoCategory] = useState<TodoCategory>("Prioritas");
  const [todoPriority, setTodoPriority] = useState<"high" | "medium" | "low">("high");

  // Sport State (Lari, Sepeda, Renang)
  const [sportType, setSportType] = useState<SportType>("lari");
  const [distanceKm, setDistanceKm] = useState("5.0");
  const [durationMins, setDurationMins] = useState("30");
  const [poolLaps, setPoolLaps] = useState("20");
  const [poolLengthM, setPoolLengthM] = useState<25 | 50>(25);
  const [sportNotes, setSportNotes] = useState("");

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoTitle.trim()) return;
    onAddTodo({
      id: `td-${Date.now()}`,
      title: todoTitle.trim(),
      category: todoCategory,
      priority: todoPriority,
      completed: false,
      dueDate: getTodayISO(),
    });
    setTodoTitle("");
  };

  const handleCreateWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Number(durationMins) || 20);
    let dist = Number(distanceKm) || 0;
    let paceOrSpeed = "";
    let calories = mins * 8;

    if (sportType === "lari") {
      const paceDecimal = dist > 0 ? mins / dist : 0;
      const paceMin = Math.floor(paceDecimal);
      const paceSec = Math.round((paceDecimal - paceMin) * 60)
        .toString()
        .padStart(2, "0");
      paceOrSpeed = dist > 0 ? `${paceMin}'${paceSec}" /km` : "-";
      calories = Math.round(dist * 62);
    } else if (sportType === "sepeda") {
      const speed = dist > 0 ? (dist / (mins / 60)).toFixed(1) : "0";
      paceOrSpeed = `${speed} km/jam`;
      calories = Math.round(mins * 7.5);
    } else if (sportType === "renang") {
      const laps = Math.max(1, Number(poolLaps) || 10);
      const meters = laps * poolLengthM;
      dist = Number((meters / 1000).toFixed(2));
      paceOrSpeed = `${meters} m (${laps} lap × ${poolLengthM}m)`;
      calories = Math.round(mins * 9.5);
    }

    onAddWorkout({
      id: `wk-${Date.now()}`,
      sportType,
      distanceKm: dist,
      durationMins: mins,
      paceOrSpeed,
      poolLaps: sportType === "renang" ? Number(poolLaps) : undefined,
      poolLengthM: sportType === "renang" ? poolLengthM : undefined,
      calories,
      notes: sportNotes.trim() || undefined,
      date: getTodayISO(),
    });
    setSportNotes("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* LEFT COLUMN: TO-DO LIST MANAGER (5 cols) */}
      <section className="bento-card rounded-3xl p-6 lg:col-span-5">
        <div className="mb-4">
          <h2 className="text-lg font-extrabold">To-Do List Harian</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Susun prioritas pentingmu hari ini, {nickname}
          </p>
        </div>

        <form onSubmit={handleCreateTodo} className="mb-5 space-y-2.5">
          <input
            type="text"
            value={todoTitle}
            onChange={(e) => setTodoTitle(e.target.value)}
            placeholder="Tambah tugas baru..."
            className="w-full rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-2.5 text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
          />
          <div className="flex gap-2">
            <select
              value={todoCategory}
              onChange={(e) => setTodoCategory(e.target.value as TodoCategory)}
              className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 text-xs font-semibold outline-none dark:border-white/10 dark:bg-slate-900/60"
            >
              <option value="Prioritas">Prioritas</option>
              <option value="Belajar">Belajar</option>
              <option value="Kesehatan">Kesehatan</option>
              <option value="Pribadi">Pribadi</option>
            </select>
            <select
              value={todoPriority}
              onChange={(e) =>
                setTodoPriority(e.target.value as "high" | "medium" | "low")
              }
              className="rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 text-xs font-semibold outline-none dark:border-white/10 dark:bg-slate-900/60"
            >
              <option value="high">Tinggi</option>
              <option value="medium">Sedang</option>
              <option value="low">Santai</option>
            </select>
            <button
              type="submit"
              className="flex items-center justify-center rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow hover:bg-sky-400"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {todos.map((todo) => (
            <motion.div
              layout
              key={todo.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                todo.completed
                  ? "border-transparent bg-slate-500/5 opacity-65"
                  : "border-slate-200/70 bg-white/40 dark:border-white/10 dark:bg-slate-900/40"
              }`}
            >
              <button
                onClick={() => onToggleTodo(todo.id)}
                className="flex flex-1 items-start gap-2.5 text-left"
              >
                {todo.completed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                )}
                <div>
                  <p
                    className={`text-xs font-semibold leading-snug ${
                      todo.completed ? "line-through" : ""
                    }`}
                  >
                    {todo.title}
                  </p>
                  <span className="mt-1 inline-block rounded-md bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                    {todo.category}
                  </span>
                </div>
              </button>
              <button
                onClick={() => onDeleteTodo(todo.id)}
                className="p-1.5 text-slate-400 transition hover:text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* RIGHT COLUMN: SPORTS TRACKER - LARI, SEPEDA, RENANG (7 cols) */}
      <section className="bento-card rounded-3xl p-6 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Tracker Olahraga Spesifik</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kalkulasi otomatis pace lari, kecepatan sepeda, dan meter renang
            </p>
          </div>
          <Flame className="h-5 w-5 text-emerald-500" />
        </div>

        {/* Sport Selector Pills */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[
            { id: "lari", label: "Lari", icon: Footprints },
            { id: "sepeda", label: "Sepeda", icon: Bike },
            { id: "renang", label: "Renang", icon: Waves },
          ].map((item) => {
            const Icon = item.icon;
            const active = sportType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSportType(item.id as SportType)}
                className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-bold transition ${
                  active
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200/70 bg-white/40 text-slate-500 dark:border-white/10 dark:bg-slate-900/40"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreateWorkout} className="mb-6 space-y-3">
          {sportType !== "renang" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Jarak (Kilometer)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Durasi (Menit)
                </label>
                <input
                  type="number"
                  min="1"
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Jumlah Lap
                </label>
                <input
                  type="number"
                  min="1"
                  value={poolLaps}
                  onChange={(e) => setPoolLaps(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2.5 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Kolam
                </label>
                <select
                  value={poolLengthM}
                  onChange={(e) => setPoolLengthM(Number(e.target.value) as 25 | 50)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2.5 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/60"
                >
                  <option value={25}>25 m</option>
                  <option value={50}>50 m</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                  Durasi (Mnt)
                </label>
                <input
                  type="number"
                  min="1"
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2.5 font-mono text-sm outline-none dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={sportNotes}
              onChange={(e) => setSportNotes(e.target.value)}
              placeholder="Catatan sesi (opsional, misal: ritme nyaman, cuaca cerah)"
              className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-5 py-2.5 text-xs font-bold text-white shadow-md"
            >
              Simpan Sesi
            </button>
          </div>
        </form>

        {/* Workout History */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Riwayat Latihan
          </h3>
          {workouts.map((wk) => (
            <div
              key={wk.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/40 p-3.5 dark:border-white/10 dark:bg-slate-900/40"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold capitalize text-emerald-600 dark:text-emerald-400">
                    {wk.sportType}
                  </span>
                  <span className="font-mono text-sm font-bold">{wk.distanceKm} km</span>
                  <span className="font-mono text-xs text-slate-400">
                    ({wk.durationMins} mnt)
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-sky-500">{wk.paceOrSpeed}</p>
                {wk.notes && (
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {wk.notes}
                  </p>
                )}
              </div>
              <div className="text-right font-mono">
                <span className="block text-xs font-bold text-amber-500">
                  ~{wk.calories} kkal
                </span>
                <span className="text-[10px] text-slate-400">{wk.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
