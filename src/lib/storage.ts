import { HaTraState, UserProfile } from "@/types/hatra";
import { supabase, isSupabaseConfigured } from "./supabase";
import { clearDeviceSecurityTokens } from "./device-security";

const STORAGE_KEY = "hatra_personal_vault_v1";

export const getTodayISO = (): string => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
};

export function createInitialSeedState(profile: UserProfile): HaTraState {
  const today = getTodayISO();
  return {
    profile,
    todos: [
      {
        id: "td-1",
        title: "Selesaikan sesi pagi & cek target harian di HaTra",
        category: "Prioritas",
        priority: "high",
        completed: true,
        dueDate: today,
      },
      {
        id: "td-2",
        title: "Latihan fisik 30 menit (Lari / Sepeda / Renang)",
        category: "Kesehatan",
        priority: "high",
        completed: false,
        dueDate: today,
      },
      {
        id: "td-3",
        title: "Baca minimal 15 halaman buku & catat 1 poin penting",
        category: "Belajar",
        priority: "medium",
        completed: false,
        dueDate: today,
      },
    ],
    workouts: [
      {
        id: "wk-1",
        sportType: "lari",
        distanceKm: 5.2,
        durationMins: 28,
        paceOrSpeed: "5:23 /km",
        calories: 340,
        notes: "Lari pagi ritme stabil & napas teratur",
        date: today,
      },
    ],
    books: [
      {
        id: "bk-1",
        title: "Atomic Habits",
        author: "James Clear",
        totalPages: 320,
        currentPage: 112,
        status: "reading",
        keyTakeaways: [
          "Perubahan kecil 1% setiap hari menciptakan efek majemuk yang luar biasa.",
          "Fokus pada sistem harian, bukan sekadar target akhir.",
        ],
        updatedAt: today,
      },
    ],
    screenTimeLogs: [
      {
        id: "st-1",
        date: today,
        minutesUsed: 45,
        appCategory: "Sosial Media & Hiburan",
        note: "Sesi pagi terkontrol",
      },
    ],
    journals: [
      {
        id: "jr-1",
        title: "Hari Pertama Bersama HaTra",
        content:
          "Memulai langkah baru untuk hidup lebih terstruktur, menjaga fokus belajar, serta konsisten berolahraga tanpa distraksi berlebih.",
        mood: "fokus",
        energyLevel: 5,
        gratitudeNote: "Bersyukur masih diberi kesehatan dan waktu untuk bertumbuh.",
        date: today,
      },
    ],
    wakeLogs: [
      {
        id: "wg-1",
        date: today,
        targetTime: profile.targetWakeTime || "05:00",
        actualTime: profile.targetWakeTime || "05:00",
        deltaMinutes: 0,
        status: "on_time",
      },
    ],
    learningTopics: [
      {
        id: "lr-1",
        topic: "Arsitektur Software & Problem Solving",
        category: "Teknologi & Logika",
        progressPercent: 45,
        minutesSpent: 90,
        nextMilestone: "Membangun modul terintegrasi & optimasi performa",
        updatedAt: today,
      },
    ],
  };
}

export function loadHaTraState(): HaTraState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as HaTraState;
  } catch {
    return null;
  }
}

export async function saveHaTraState(state: HaTraState): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

  // Sinkronisasi opsional ke Supabase jika kredensial dikonfigurasi & user terautentikasi
  if (isSupabaseConfigured && supabase && state.profile) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        await supabase.from("profiles").upsert({
          id: authData.user.id,
          full_name: state.profile.fullName,
          nickname: state.profile.nickname,
          active_device_token: state.profile.deviceToken,
          device_label: state.profile.deviceFingerprintLabel,
          theme_preference: state.profile.theme,
          daily_screen_limit_mins: state.profile.dailyScreenLimitMins,
          target_wake_time: state.profile.targetWakeTime,
          updated_at: new Date().toISOString(),
        });
      }
    } catch {
      // Tetap aman tersimpan secara lokal apabila offline
    }
  }
}

export async function wipeAllHaTraData(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    clearDeviceSecurityTokens();
  }
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.rpc("reset_user_hatra_data");
      await supabase.auth.signOut();
    } catch {
      // Ignore if offline or anonymous local mode
    }
  }
}
