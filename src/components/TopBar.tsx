"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Sun, Moon, UserCog, ShieldCheck, CheckCheck } from "lucide-react";
import { AppNotification, ThemeMode, UserProfile } from "@/types/hatra";

interface TopBarProps {
  profile: UserProfile;
  theme: ThemeMode;
  notifications: AppNotification[];
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
  onMarkAllRead: () => void;
}

export default function TopBar({
  profile,
  theme,
  notifications,
  onToggleTheme,
  onOpenAccountModal,
  onMarkAllRead,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6">
      <div className="bento-card flex items-center justify-between rounded-2xl px-4 py-2.5">
        {/* Left Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 font-extrabold text-white shadow-md shadow-sky-500/20">
            H
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight">HaTra</span>
              <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                1-Device Vault
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Hai, <span className="font-semibold text-sky-500">{profile.nickname}</span>
            </p>
          </div>
        </div>

        {/* Right Controls: Notifications, Animated Theme Toggle, Account & Reset */}
        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifikasi Pengingat"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/70 bg-white/50 text-slate-700 transition hover:border-sky-400 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500" />
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="bento-card absolute right-0 mt-2.5 w-80 origin-top-right rounded-2xl p-4 shadow-2xl sm:w-96"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Notifikasi & Pengingat
                    </h3>
                    <button
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-500 hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Tandai dibaca
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3 text-xs transition ${
                          item.read
                            ? "border-transparent bg-slate-500/5 opacity-80"
                            : "border-sky-500/25 bg-sky-500/10"
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{item.title}</span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {item.timeLabel}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Animated Light / Dark Switcher */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onToggleTheme}
            aria-label="Ganti Tema"
            className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200/70 bg-white/50 text-slate-700 transition hover:border-sky-400 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "dark" ? (
                <motion.span
                  key="moon"
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.28 }}
                >
                  <Moon className="h-4 w-4 text-sky-400" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun"
                  initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.28 }}
                >
                  <Sun className="h-4 w-4 text-amber-500" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Account & Settings */}
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onOpenAccountModal}
            className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white/50 px-3 py-2 text-xs font-semibold transition hover:border-sky-400 dark:border-white/10 dark:bg-slate-900/50"
          >
            <UserCog className="h-4 w-4 text-sky-500" />
            <span className="hidden sm:inline">Akun</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
