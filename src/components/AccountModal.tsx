"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  RotateCcw,
  Save,
  Download,
  Smartphone,
  AlertTriangle,
} from "lucide-react";
import { HaTraState, UserProfile } from "@/types/hatra";

interface AccountModalProps {
  isOpen: boolean;
  state: HaTraState;
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetAccount: () => void;
}

export default function AccountModal({
  isOpen,
  state,
  onClose,
  onUpdateProfile,
  onResetAccount,
}: AccountModalProps) {
  const profile = state.profile;
  const [fullName, setFullName] = useState(profile?.fullName || "");
  const [nickname, setNickname] = useState(profile?.nickname || "");
  const [targetWakeTime, setTargetWakeTime] = useState(profile?.targetWakeTime || "05:00");
  const [dailyScreenLimitMins, setDailyScreenLimitMins] = useState(
    profile?.dailyScreenLimitMins || 180
  );
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen || !profile) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !nickname.trim()) return;
    onUpdateProfile({
      ...profile,
      fullName: fullName.trim(),
      nickname: nickname.trim(),
      targetWakeTime,
      dailyScreenLimitMins: Number(dailyScreenLimitMins) || 180,
    });
    onClose();
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hatra-backup-${profile.nickname.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          className="bento-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Pengaturan Akun & Keamanan</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kelola identitas sapaan, isolasi perangkat, dan reset data
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-500/10 hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 1-Device Lock Security Status */}
          <div className="mb-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Single-Device Isolation Aktif
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Perangkat terikat: <span className="font-semibold">{profile.deviceFingerprintLabel}</span>
            </p>
            <p className="mt-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
              Token ID: {profile.deviceToken.slice(0, 18)}••••••••
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nama Panggilan
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Target Bangun
                </label>
                <input
                  type="time"
                  value={targetWakeTime}
                  onChange={(e) => setTargetWakeTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Batas Screen Time (Mnt)
                </label>
                <input
                  type="number"
                  min={30}
                  max={720}
                  value={dailyScreenLimitMins}
                  onChange={(e) => setDailyScreenLimitMins(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200/80 bg-white/60 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-sky-500 dark:border-white/10 dark:bg-slate-900/60"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-md"
              >
                <Save className="h-4 w-4" />
                Simpan Perubahan
              </button>
              <button
                type="button"
                onClick={handleExportJSON}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs font-semibold transition hover:border-sky-400 dark:border-white/10"
              >
                <Download className="h-4 w-4" />
                Backup Data
              </button>
            </div>
          </form>

          {/* Reset & Atur Ulang Akun Zone */}
          <div className="mt-6 border-t border-slate-200/50 pt-5 dark:border-white/10">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-500 transition hover:bg-rose-500/20"
              >
                <RotateCcw className="h-4 w-4" />
                Reset & Atur Ulang Akun dari Awal
              </button>
            ) : (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-500">
                  <AlertTriangle className="h-4 w-4" />
                  Konfirmasi Reset Total
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Semua nama, kunci perangkat, dan seluruh riwayat tracker di perangkat ini akan
                  dihapus bersih dan dikembalikan ke layar setup awal.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={onResetAccount}
                    className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    Ya, Hapus & Reset Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-slate-300/40 px-3 py-2 text-xs font-semibold"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
