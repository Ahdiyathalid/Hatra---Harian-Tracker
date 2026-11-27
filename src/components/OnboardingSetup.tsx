"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, ArrowRight, User, Clock, Smartphone } from "lucide-react";
import { UserProfile } from "@/types/hatra";
import {
  generateOrGetLocalDeviceToken,
  getDeviceReadableLabel,
  bindDeviceToken,
} from "@/lib/device-security";

interface OnboardingSetupProps {
  onCompleteSetup: (profile: UserProfile) => void;
}

export default function OnboardingSetup({ onCompleteSetup }: OnboardingSetupProps) {
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [targetWakeTime, setTargetWakeTime] = useState("05:00");
  const [dailyScreenLimitMins, setDailyScreenLimitMins] = useState(180);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !nickname.trim()) {
      setError("Mohon isi Nama Lengkap dan Nama Panggilan agar HaTra bisa menyapamu.");
      return;
    }

    const token = generateOrGetLocalDeviceToken();
    bindDeviceToken(token);

    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      nickname: nickname.trim(),
      deviceToken: token,
      deviceFingerprintLabel: getDeviceReadableLabel(),
      theme: "dark",
      dailyScreenLimitMins: Number(dailyScreenLimitMins) || 180,
      targetWakeTime: targetWakeTime || "05:00",
      createdAt: new Date().toISOString(),
    };

    onCompleteSetup(newProfile);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Ambient Aurora */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl animate-aurora-slow" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl animate-aurora-slow" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="bento-card relative z-10 w-full max-w-lg rounded-3xl p-6 sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 font-bold text-white shadow-lg shadow-sky-500/25">
              H
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Setup Identitas HaTra</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personal Companion & 1-Device Private Vault
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            1-Device Lock
          </span>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Selamat datang di <span className="font-semibold text-sky-500">HaTra</span>. Atur
          nama panggilanmu agar asisten harianmu dapat menyapa dan menemani progresmu setiap hari.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <User className="h-3.5 w-3.5 text-sky-500" />
              Nama Lengkap
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setError("");
              }}
              placeholder="Contoh: Ahdiyat Halid Syauqi"
              className="w-full rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-white/10 dark:bg-slate-900/60"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Nama Panggilan (Digunakan untuk Sapaan Harian)
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError("");
              }}
              placeholder="Contoh: Diyat / Halid"
              className="w-full rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-slate-900/60"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                Target Bangun Pagi
              </label>
              <input
                type="time"
                value={targetWakeTime}
                onChange={(e) => setTargetWakeTime(e.target.value)}
                className="w-full rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-3 font-mono text-sm outline-none transition focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Smartphone className="h-3.5 w-3.5 text-violet-500" />
                Batas Layar HP (Menit/Hari)
              </label>
              <input
                type="number"
                min={30}
                max={720}
                step={15}
                value={dailyScreenLimitMins}
                onChange={(e) => setDailyScreenLimitMins(Number(e.target.value))}
                className="w-full rounded-2xl border border-slate-200/80 bg-white/60 px-4 py-3 font-mono text-sm outline-none transition focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
              {error}
            </p>
          )}

          <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-3.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-sky-500">Proteksi Privasi Aktif:</span> Profil
            dan seluruh riwayat aktivitasmu akan dikunci khusus pada perangkat ini dan dapat
            di-reset kapan saja melalui menu Akun.
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
          >
            Mulai Perjalanan Bersama HaTra
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
