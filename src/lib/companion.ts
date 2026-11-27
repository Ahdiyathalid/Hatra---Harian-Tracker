import { HaTraState, AppNotification } from "@/types/hatra";
import { getTodayISO } from "./storage";

export interface HarmonyMetrics {
  physicalScore: number; // Olahraga (Lari, Sepeda, Renang)
  cognitiveScore: number; // Baca Buku & Belajar
  disciplineScore: number; // To-Do & Wake-Up
  selfControlScore: number; // Screen Time & Journaling
  overallHarmony: number;
}

export function calculateHarmonyMetrics(state: HaTraState): HarmonyMetrics {
  const today = getTodayISO();

  // 1. Physical Score (Target: 30+ mins workout today or recent active workout)
  const todayWorkouts = state.workouts.filter((w) => w.date === today);
  const workoutMins = todayWorkouts.reduce((acc, w) => acc + w.durationMins, 0);
  const physicalScore = Math.min(100, Math.round((workoutMins / 30) * 100));

  // 2. Cognitive Score (Books progress + Learning minutes)
  const activeBooks = state.books.filter((b) => b.status === "reading" || b.status === "completed");
  const bookFactor = activeBooks.length > 0 ? 50 : 0;
  const totalLearningMins = state.learningTopics.reduce((acc, l) => acc + l.minutesSpent, 0);
  const learningFactor = Math.min(50, Math.round((totalLearningMins / 60) * 50));
  const cognitiveScore = Math.min(100, bookFactor + learningFactor);

  // 3. Discipline Score (Todo completion + Wake-up check-in)
  const todayTodos = state.todos.filter((t) => t.dueDate === today);
  const completedTodos = todayTodos.filter((t) => t.completed).length;
  const todoRatio = todayTodos.length > 0 ? (completedTodos / todayTodos.length) * 65 : 40;
  const todayWake = state.wakeLogs.find((w) => w.date === today);
  const wakeBonus = todayWake ? (todayWake.status !== "late" ? 35 : 20) : 0;
  const disciplineScore = Math.min(100, Math.round(todoRatio + wakeBonus));

  // 4. Self-Control Score (Screen time under limit + Journal today)
  const limit = state.profile?.dailyScreenLimitMins || 180;
  const todayScreenMins = state.screenTimeLogs
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutesUsed, 0);
  const screenHealth =
    todayScreenMins <= limit
      ? Math.max(25, Math.round(65 * (1 - todayScreenMins / (limit * 1.35))))
      : 10;
  const todayJournal = state.journals.some((j) => j.date === today);
  const journalBonus = todayJournal ? 35 : 0;
  const selfControlScore = Math.min(100, screenHealth + journalBonus);

  const overallHarmony = Math.round(
    (physicalScore + cognitiveScore + disciplineScore + selfControlScore) / 4
  );

  return {
    physicalScore,
    cognitiveScore,
    disciplineScore,
    selfControlScore,
    overallHarmony,
  };
}

export function getCompanionInsight(state: HaTraState): {
  greeting: string;
  message: string;
  actionSuggestion: string;
} {
  const nickname = state.profile?.nickname || "Sahabat";
  const hour = new Date().getHours();
  const today = getTodayISO();

  let greeting = `Selamat malam, ${nickname}`;
  if (hour >= 4 && hour < 11) greeting = `Selamat pagi, ${nickname}`;
  else if (hour >= 11 && hour < 15) greeting = `Selamat siang, ${nickname}`;
  else if (hour >= 15 && hour < 19) greeting = `Selamat sore, ${nickname}`;

  const limit = state.profile?.dailyScreenLimitMins || 180;
  const todayScreenMins = state.screenTimeLogs
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutesUsed, 0);
  const remainingScreen = limit - todayScreenMins;

  const pendingTodos = state.todos.filter((t) => !t.completed).length;
  const hasWorkedOutToday = state.workouts.some((w) => w.date === today);

  if (remainingScreen <= 30 && remainingScreen > 0) {
    return {
      greeting,
      message: `Jatah screen time santaimu tinggal ${remainingScreen} menit hari ini. Mari jaga kejernihan fokusmu.`,
      actionSuggestion: "Alihkan 15 menit ke membaca buku atau journaling malam.",
    };
  }

  if (!hasWorkedOutToday && hour < 18) {
    return {
      greeting,
      message: `Tubuhmu belum mencatat sesi gerak hari ini. Lari ringan, bersepeda, atau berenang akan menaikkan energi.`,
      actionSuggestion: "Catat sesi olahraga pertamamu hari ini di tab Aktivitas.",
    };
  }

  if (pendingTodos > 0) {
    return {
      greeting,
      message: `Kamu memiliki ${pendingTodos} agenda yang menunggu diselesaikan. Langkah kecil yang konsisten mengalahkan penundaan.`,
      actionSuggestion: "Selesaikan 1 tugas prioritas tertinggi sekarang.",
    };
  }

  return {
    greeting,
    message: `Ritme harianmu sangat terjaga, ${nickname}. Semua pilar utama berjalan harmonis dan terukur.`,
    actionSuggestion: "Tuliskan refleksi singkat hari ini agar momentum tetap terekam.",
  };
}

export function generateSmartNotifications(state: HaTraState): AppNotification[] {
  const nickname = state.profile?.nickname || "Kamu";
  const today = getTodayISO();
  const list: AppNotification[] = [];

  const todayWake = state.wakeLogs.find((w) => w.date === today);
  if (!todayWake) {
    list.push({
      id: "notif-wake",
      title: "Pengingat Bangun & Morning Anchor",
      message: `Target bangunmu pukul ${state.profile?.targetWakeTime || "05:00"}. Klik check-in di tab Refleksi untuk mencatat disiplin pagimu.`,
      type: "wake",
      timeLabel: "Pagi Ini",
      read: false,
    });
  }

  const limit = state.profile?.dailyScreenLimitMins || 180;
  const used = state.screenTimeLogs
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutesUsed, 0);

  if (used >= limit * 0.8) {
    list.push({
      id: "notif-screen",
      title: "Digital Sunset Alert",
      message: `${nickname}, penggunaan layar sudah mencapai ${used} dari ${limit} menit batas harian.`,
      type: "screentime",
      timeLabel: "Baru Saja",
      read: false,
    });
  }

  const readingBook = state.books.find((b) => b.status === "reading");
  if (readingBook) {
    list.push({
      id: "notif-book",
      title: "Lanjutkan Bacaanmu",
      message: `"${readingBook.title}" berada di halaman ${readingBook.currentPage}/${readingBook.totalPages}. Luangkan 10 menit membaca.`,
      type: "focus",
      timeLabel: "Hari Ini",
      read: true,
    });
  }

  list.push({
    id: "notif-vault",
    title: "Keamanan 1-Device Aktif",
    message: `Sesi pribadi ${nickname} terenkripsi dan terkunci eksklusif pada perangkat ini.`,
    type: "companion",
    timeLabel: "Sistem",
    read: true,
  });

  return list;
}
