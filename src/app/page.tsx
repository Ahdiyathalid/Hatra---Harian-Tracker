"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { ShieldAlert, RotateCcw } from "lucide-react";
import {
  AppNotification,
  BookItem,
  HaTraState,
  JournalEntry,
  LearningTopic,
  NavTab,
  ScreenTimeLog,
  ThemeMode,
  TodoItem,
  UserProfile,
  WakeLog,
  WorkoutSession,
} from "@/types/hatra";
import {
  createInitialSeedState,
  loadHaTraState,
  saveHaTraState,
  wipeAllHaTraData,
} from "@/lib/storage";
import { verifySingleDeviceAccess } from "@/lib/device-security";
import { generateSmartNotifications } from "@/lib/companion";

import CinematicSplash from "@/components/CinematicSplash";
import OnboardingSetup from "@/components/OnboardingSetup";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import AccountModal from "@/components/AccountModal";

import HomeDashboard from "@/features/home/HomeDashboard";
import ActivityView from "@/features/activity/ActivityView";
import FocusView from "@/features/focus/FocusView";
import ReflectionView from "@/features/reflection/ReflectionView";

export default function HaTraApplication() {
  const [showSplash, setShowSplash] = useState(true);
  const [appState, setAppState] = useState<HaTraState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [deviceBlocked, setDeviceBlocked] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Register Service Worker for PWA
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Load saved state & enforce Single-Device Isolation
  useEffect(() => {
    const saved = loadHaTraState();
    if (saved && saved.profile) {
      const check = verifySingleDeviceAccess(saved.profile.deviceToken);
      if (!check.authorized) {
        setDeviceBlocked(true);
        return;
      }
      setAppState(saved);
      setTheme(saved.profile.theme || "dark");
      setNotifications(generateSmartNotifications(saved));
    }
  }, []);

  // Sync HTML dark class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const persistState = useCallback((next: HaTraState) => {
    setAppState(next);
    setNotifications(generateSmartNotifications(next));
    saveHaTraState(next);
  }, []);

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    const apply = () => {
      setTheme(nextTheme);
      if (appState && appState.profile) {
        persistState({
          ...appState,
          profile: { ...appState.profile, theme: nextTheme },
        });
      }
    };

    // View Transitions API circular reveal if supported
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (doc.startViewTransition) {
      doc.startViewTransition(apply);
    } else {
      apply();
    }
  };

  const handleCompleteOnboarding = (profile: UserProfile) => {
    const seeded = createInitialSeedState(profile);
    persistState(seeded);
  };

  const handleResetAccount = async () => {
    await wipeAllHaTraData();
    setAccountModalOpen(false);
    setDeviceBlocked(false);
    setAppState(null);
    setActiveTab("home");
  };

  // Unauthorized Device Lock Screen
  if (deviceBlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090D16] p-6 text-white">
        <div className="bento-card max-w-md rounded-3xl p-8 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="mt-4 text-xl font-extrabold">Akses Perangkat Ditolak</h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Akun HaTra ini terkunci secara eksklusif pada 1 perangkat utama. Perangkat lain
            tidak diizinkan mengakses atau menyinkronkan data pribadi ini.
          </p>
          <button
            onClick={handleResetAccount}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-xs font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Buat Akun Baru di Perangkat Ini
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-28">
      {/* Subtle Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute -right-24 bottom-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      {/* 1. Cinematic Loading Screen */}
      <AnimatePresence>
        {showSplash && <CinematicSplash onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {/* 2. Onboarding Setup if No Account Exists */}
      {!showSplash && (!appState || !appState.profile) && (
        <OnboardingSetup onCompleteSetup={handleCompleteOnboarding} />
      )}

      {/* 3. Main Authenticated Single-Device Workspace */}
      {!showSplash && appState && appState.profile && (
        <>
          <TopBar
            profile={appState.profile}
            theme={theme}
            notifications={notifications}
            onToggleTheme={handleToggleTheme}
            onOpenAccountModal={() => setAccountModalOpen(true)}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
          />

          <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-5 sm:px-6">
            {activeTab === "home" && (
              <HomeDashboard state={appState} onNavigate={setActiveTab} />
            )}

            {activeTab === "activity" && (
              <ActivityView
                nickname={appState.profile.nickname}
                todos={appState.todos}
                workouts={appState.workouts}
                onAddTodo={(todo: TodoItem) =>
                  persistState({ ...appState, todos: [todo, ...appState.todos] })
                }
                onToggleTodo={(id: string) =>
                  persistState({
                    ...appState,
                    todos: appState.todos.map((t) =>
                      t.id === id ? { ...t, completed: !t.completed } : t
                    ),
                  })
                }
                onDeleteTodo={(id: string) =>
                  persistState({
                    ...appState,
                    todos: appState.todos.filter((t) => t.id !== id),
                  })
                }
                onAddWorkout={(wk: WorkoutSession) =>
                  persistState({ ...appState, workouts: [wk, ...appState.workouts] })
                }
              />
            )}

            {activeTab === "focus" && (
              <FocusView
                nickname={appState.profile.nickname}
                dailyScreenLimitMins={appState.profile.dailyScreenLimitMins}
                screenTimeLogs={appState.screenTimeLogs}
                books={appState.books}
                learningTopics={appState.learningTopics}
                onAddScreenLog={(log: ScreenTimeLog) =>
                  persistState({
                    ...appState,
                    screenTimeLogs: [log, ...appState.screenTimeLogs],
                  })
                }
                onAddBook={(book: BookItem) =>
                  persistState({ ...appState, books: [book, ...appState.books] })
                }
                onUpdateBookProgress={(id, newPage, takeaway) =>
                  persistState({
                    ...appState,
                    books: appState.books.map((b) => {
                      if (b.id !== id) return b;
                      const updatedTakeaways =
                        takeaway && takeaway.trim()
                          ? [...b.keyTakeaways, takeaway.trim()]
                          : b.keyTakeaways;
                      return {
                        ...b,
                        currentPage: newPage,
                        status: newPage >= b.totalPages ? "completed" : "reading",
                        keyTakeaways: updatedTakeaways,
                      };
                    }),
                  })
                }
                onAddLearningTopic={(topic: LearningTopic) =>
                  persistState({
                    ...appState,
                    learningTopics: [topic, ...appState.learningTopics],
                  })
                }
                onUpdateLearningProgress={(id, progress, addedMins) =>
                  persistState({
                    ...appState,
                    learningTopics: appState.learningTopics.map((t) =>
                      t.id === id
                        ? {
                            ...t,
                            progressPercent: progress,
                            minutesSpent: t.minutesSpent + addedMins,
                          }
                        : t
                    ),
                  })
                }
              />
            )}

            {activeTab === "reflection" && (
              <ReflectionView
                nickname={appState.profile.nickname}
                targetWakeTime={appState.profile.targetWakeTime}
                wakeLogs={appState.wakeLogs}
                journals={appState.journals}
                topTodos={appState.todos}
                onCheckInWakeUp={(log: WakeLog) =>
                  persistState({
                    ...appState,
                    wakeLogs: [
                      log,
                      ...appState.wakeLogs.filter((w) => w.date !== log.date),
                    ],
                  })
                }
                onAddJournal={(entry: JournalEntry) =>
                  persistState({
                    ...appState,
                    journals: [entry, ...appState.journals],
                  })
                }
              />
            )}
          </main>

          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

          <AccountModal
            isOpen={accountModalOpen}
            state={appState}
            onClose={() => setAccountModalOpen(false)}
            onUpdateProfile={(updatedProfile) =>
              persistState({ ...appState, profile: updatedProfile })
            }
            onResetAccount={handleResetAccount}
          />
        </>
      )}
    </div>
  );
}
