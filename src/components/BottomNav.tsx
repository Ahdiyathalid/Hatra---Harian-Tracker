"use client";

import React from "react";
import { motion } from "framer-motion";
import { LayoutGrid, Activity, BrainCircuit, BookHeart } from "lucide-react";
import { NavTab } from "@/types/hatra";

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; sub: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", sub: "Dashboard", icon: LayoutGrid },
  { id: "activity", label: "Aktivitas", sub: "To-Do & Olahraga", icon: Activity },
  { id: "focus", label: "Fokus", sub: "Belajar, Buku & HP", icon: BrainCircuit },
  { id: "reflection", label: "Refleksi", sub: "Jurnal & Bangun", icon: BookHeart },
];

export default function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi Utama HaTra"
      className="fixed bottom-4 left-0 right-0 z-30 mx-auto w-full max-w-xl px-4"
    >
      <div className="bento-card flex items-center justify-between rounded-3xl p-1.5 shadow-2xl">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className="relative flex flex-1 flex-col items-center justify-center rounded-2xl py-2 text-center transition focus:outline-none"
            >
              {isActive && (
                <motion.div
                  layoutId="hatraActiveDock"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-sky-500/20 via-cyan-500/15 to-emerald-500/20 ring-1 ring-sky-400/40"
                />
              )}
              <Icon
                className={`relative z-10 h-5 w-5 transition-transform duration-200 ${
                  isActive
                    ? "scale-110 text-sky-500 dark:text-sky-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              />
              <span
                className={`relative z-10 mt-1 text-[11px] font-bold tracking-tight ${
                  isActive
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
