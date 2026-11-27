"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Smartphone,
  ShieldAlert,
  BookOpen,
  GraduationCap,
  Play,
  Pause,
  Plus,
  Lightbulb,
  Lock,
} from "lucide-react";
import { BookItem, LearningTopic, ScreenTimeLog } from "@/types/hatra";
import { getTodayISO } from "@/lib/storage";

interface FocusViewProps {
  nickname: string;
  dailyScreenLimitMins: number;
  screenTimeLogs: ScreenTimeLog[];
  books: BookItem[];
  learningTopics: LearningTopic[];
  onAddScreenLog: (log: ScreenTimeLog) => void;
  onAddBook: (book: BookItem) => void;
  onUpdateBookProgress: (id: string, newPage: number, takeaway?: string) => void;
  onAddLearningTopic: (topic: LearningTopic) => void;
  onUpdateLearningProgress: (id: string, progress: number, addedMins: number) => void;
}

export default function FocusView({
  nickname,
  dailyScreenLimitMins,
  screenTimeLogs,
  books,
  learningTopics,
  onAddScreenLog,
  onAddBook,
  onUpdateBookProgress,
  onAddLearningTopic,
  onUpdateLearningProgress,
}: FocusViewProps) {
  const today = getTodayISO();

  // Screen Time State
  const [screenMinsInput, setScreenMinsInput] = useState("20");
  const [screenCat, setScreenCat] = useState("Sosial Media");
  const [detoxLockActive, setDetoxLockActive] = useState(false);

  // Study Stopwatch Timer State
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [selectedTopicId, setSelectedTopicId] = useState(learningTopics[0]?.id || "");

  // New Topic Form
  const [newTopicName, setNewTopicName] = useState("");
  const [newMilestone, setNewMilestone] = useState("");

  // Book Form & Progress Update
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookPages, setBookPages] = useState("250");
  const [pageUpdates, setPageUpdates] = useState<Record<string, string>>({});
  const [takeawayInputs, setTakeawayInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const usedToday = screenTimeLogs
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutesUsed, 0);
  const remainingMins = Math.max(0, dailyScreenLimitMins - usedToday);
  const usageRatio = Math.min(100, Math.round((usedToday / dailyScreenLimitMins) * 100));

  const handleLogScreen = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Number(screenMinsInput) || 15);
    onAddScreenLog({
      id: `st-${Date.now()}`,
      date: today,
      minutesUsed: mins,
      appCategory: screenCat,
    });
  };

  const handleSaveStudySession = () => {
    const mins = Math.max(1, Math.round(secondsElapsed / 60));
    const target = learningTopics.find((t) => t.id === selectedTopicId) || learningTopics[0];
    if (target) {
      const nextProg = Math.min(100, target.progressPercent + 5);
      onUpdateLearningProgress(target.id, nextProg, mins);
    }
    setTimerRunning(false);
    setSecondsElapsed(0);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    const created: LearningTopic = {
      id: `lr-${Date.now()}`,
      topic: newTopicName.trim(),
      category: "Pengembangan Diri",
      progressPercent: 10,
      minutesSpent: 0,
      nextMilestone: newMilestone.trim() || "Kuasai konsep dasar",
      updatedAt: today,
    };
    onAddLearningTopic(created);
    setSelectedTopicId(created.id);
    setNewTopicName("");
    setNewMilestone("");
  };

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim()) return;
    onAddBook({
      id: `bk-${Date.now()}`,
      title: bookTitle.trim(),
      author: bookAuthor.trim(),
      totalPages: Math.max(10, Number(bookPages) || 200),
      currentPage: 0,
      status: "reading",
      keyTakeaways: [],
      updatedAt: today,
    });
    setBookTitle("");
    setBookAuthor("");
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Digital Detox Overlay Modal */}
      {detoxLockActive && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060911]/95 p-6 text-center text-white backdrop-blur-xl">
          <Lock className="h-12 w-12 text-sky-400" />
          <h2 className="mt-4 text-2xl font-extrabold">Mode Fokus & Digital Detox Aktif</h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Letakkan HP sejenak, {nickname}. Gunakan waktu ini untuk membaca buku, belajar
            mendalam, atau beristirahat tanpa notifikasi media sosial.
          </p>
          <button
            onClick={() => setDetoxLockActive(false)}
            className="mt-6 rounded-2xl border border-white/20 bg-white/10 px-6 py-3 text-xs font-bold hover:bg-white/20"
          >
            Saya Selesai Fokus • Buka Kembali
          </button>
        </div>
      )}

      {/* TOP ROW: Screen Time Manager + Learning Focus Timer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pengatur Jam Bermain HP (6 cols) */}
        <section className="bento-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">Pengatur Jam Bermain HP</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Batas harian: <span className="font-mono font-bold">{dailyScreenLimitMins} mnt</span>
              </p>
            </div>
            <Smartphone className="h-5 w-5 text-violet-500" />
          </div>

          <div className="mt-4 rounded-2xl border border-violet-500/20 bg-violet-500/10 p-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-400">
                  Sisa Jatah Layar Hari Ini
                </span>
                <p className="font-mono text-3xl font-extrabold">{remainingMins} Menit</p>
              </div>
              <span className="font-mono text-xs font-bold">
                Terpakai {usedToday}m ({usageRatio}%)
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/40">
              <div
                className={`h-full rounded-full transition-all ${
                  usageRatio >= 85 ? "bg-rose-500" : "bg-violet-500"
                }`}
                style={{ width: `${usageRatio}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleLogScreen} className="mt-4 flex flex-wrap gap-2">
            <select
              value={screenCat}
              onChange={(e) => setScreenCat(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 text-xs font-semibold outline-none dark:border-white/10 dark:bg-slate-900/60"
            >
              <option value="Sosial Media">Sosial Media</option>
              <option value="Video & Hiburan">Video & Hiburan</option>
              <option value="Game">Game</option>
              <option value="Browsing Santai">Browsing Santai</option>
            </select>
            <input
              type="number"
              min="5"
              max="300"
              value={screenMinsInput}
              onChange={(e) => setScreenMinsInput(e.target.value)}
              className="w-20 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 font-mono text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
            />
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-500"
            >
              Catat
            </button>
          </form>

          <button
            type="button"
            onClick={() => setDetoxLockActive(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-500/30 bg-sky-500/10 py-2.5 text-xs font-bold text-sky-500 transition hover:bg-sky-500/20"
          >
            <ShieldAlert className="h-4 w-4" />
            Aktifkan Digital Detox Lock Sekarang
          </button>
        </section>

        {/* Progres Belajar & Deep Work Timer (6 cols) */}
        <section className="bento-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">Progres Belajar & Deep Focus</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pantau penguasaan materi & sesi fokusmu
              </p>
            </div>
            <GraduationCap className="h-5 w-5 text-cyan-500" />
          </div>

          {/* Live Focus Timer */}
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">
                Timer Sesi Belajar
              </span>
              <p className="font-mono text-3xl font-extrabold">{formatClock(secondsElapsed)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-white shadow"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              {secondsElapsed > 0 && (
                <button
                  type="button"
                  onClick={handleSaveStudySession}
                  className="rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white"
                >
                  Simpan
                </button>
              )}
            </div>
          </div>

          {/* Add Learning Topic */}
          <form onSubmit={handleCreateTopic} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder="Topik belajar baru (misal: Machine Learning)"
              className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-2 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
            />
            <button
              type="submit"
              className="rounded-xl bg-cyan-600 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          {/* Learning Topics List */}
          <div className="mt-4 space-y-2.5">
            {learningTopics.map((topic) => (
              <div
                key={topic.id}
                onClick={() => setSelectedTopicId(topic.id)}
                className={`cursor-pointer rounded-2xl border p-3 transition ${
                  selectedTopicId === topic.id
                    ? "border-cyan-500/50 bg-cyan-500/5"
                    : "border-slate-200/70 bg-white/40 dark:border-white/10 dark:bg-slate-900/40"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{topic.topic}</span>
                  <span className="font-mono text-cyan-500">
                    {topic.progressPercent}% ({topic.minutesSpent}m)
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={topic.progressPercent}
                    onChange={(e) =>
                      onUpdateLearningProgress(topic.id, Number(e.target.value), 0)
                    }
                    className="h-1.5 flex-1 accent-cyan-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* BOTTOM ROW: Book Tracker & Knowledge Vault */}
      <section className="bento-card rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Baca Buku & Knowledge Vault</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lacak halaman bacaan sekaligus simpan intisari penting dari setiap buku
            </p>
          </div>
          <BookOpen className="h-5 w-5 text-amber-500" />
        </div>

        <form onSubmit={handleCreateBook} className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            value={bookTitle}
            onChange={(e) => setBookTitle(e.target.value)}
            placeholder="Judul Buku"
            className="rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            type="text"
            value={bookAuthor}
            onChange={(e) => setBookAuthor(e.target.value)}
            placeholder="Penulis"
            className="rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
          />
          <input
            type="number"
            min="10"
            value={bookPages}
            onChange={(e) => setBookPages(e.target.value)}
            placeholder="Total Halaman"
            className="rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 font-mono text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
          />
          <button
            type="submit"
            className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            + Tambah Buku
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {books.map((book) => {
            const pct = Math.min(100, Math.round((book.currentPage / book.totalPages) * 100));
            return (
              <div
                key={book.id}
                className="rounded-2xl border border-slate-200/70 bg-white/40 p-4 dark:border-white/10 dark:bg-slate-900/40"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold">{book.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{book.author}</p>
                  </div>
                  <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-500">
                    {pct}%
                  </span>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                  Halaman {book.currentPage} dari {book.totalPages}
                </p>

                {/* Update Page & Key Takeaway */}
                <div className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={0}
                      max={book.totalPages}
                      value={pageUpdates[book.id] ?? book.currentPage}
                      onChange={(e) =>
                        setPageUpdates({ ...pageUpdates, [book.id]: e.target.value })
                      }
                      className="w-24 rounded-xl border border-slate-200/80 bg-white/60 px-2.5 py-1.5 font-mono text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
                    />
                    <input
                      type="text"
                      value={takeawayInputs[book.id] || ""}
                      onChange={(e) =>
                        setTakeawayInputs({ ...takeawayInputs, [book.id]: e.target.value })
                      }
                      placeholder="Catat 1 poin penting (opsional)"
                      className="flex-1 rounded-xl border border-slate-200/80 bg-white/60 px-3 py-1.5 text-xs outline-none dark:border-white/10 dark:bg-slate-900/60"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextPg = Math.min(
                          book.totalPages,
                          Math.max(0, Number(pageUpdates[book.id] ?? book.currentPage))
                        );
                        onUpdateBookProgress(book.id, nextPg, takeawayInputs[book.id]);
                        setTakeawayInputs({ ...takeawayInputs, [book.id]: "" });
                      }}
                      className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Update
                    </button>
                  </div>
                </div>

                {book.keyTakeaways.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-slate-200/50 pt-2.5 dark:border-white/10">
                    {book.keyTakeaways.slice(-2).map((note, idx) => (
                      <p
                        key={idx}
                        className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{note}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
