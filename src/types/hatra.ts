export type ThemeMode = "light" | "dark";

export type NavTab = "home" | "activity" | "focus" | "reflection";

export type SportType = "lari" | "sepeda" | "renang";

export type TodoCategory = "Prioritas" | "Belajar" | "Kesehatan" | "Pribadi";

export type MoodType = "bersemangat" | "tenang" | "fokus" | "lelah" | "reflektif";

export interface UserProfile {
  id: string;
  fullName: string;
  nickname: string;
  deviceToken: string;
  deviceFingerprintLabel: string;
  theme: ThemeMode;
  dailyScreenLimitMins: number;
  targetWakeTime: string; // HH:mm
  createdAt: string;
}

export interface TodoItem {
  id: string;
  title: string;
  category: TodoCategory;
  priority: "high" | "medium" | "low";
  completed: boolean;
  dueDate: string;
}

export interface WorkoutSession {
  id: string;
  sportType: SportType;
  distanceKm: number;
  durationMins: number;
  paceOrSpeed: string; // e.g., "5'20" /km" or "24.5 km/jam" or "1200 m (48 lap)"
  poolLaps?: number;
  poolLengthM?: 25 | 50;
  calories: number;
  notes?: string;
  date: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: "reading" | "completed" | "wishlist";
  keyTakeaways: string[];
  updatedAt: string;
}

export interface ScreenTimeLog {
  id: string;
  date: string;
  minutesUsed: number;
  appCategory: string;
  note?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: MoodType;
  energyLevel: number; // 1-5
  gratitudeNote?: string;
  date: string;
}

export interface WakeLog {
  id: string;
  date: string;
  targetTime: string;
  actualTime: string;
  deltaMinutes: number; // negative = early, positive = late
  status: "early" | "on_time" | "late";
}

export interface LearningTopic {
  id: string;
  topic: string;
  category: string;
  progressPercent: number;
  minutesSpent: number;
  nextMilestone: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "wake" | "screentime" | "sport" | "focus" | "companion";
  timeLabel: string;
  read: boolean;
}

export interface HaTraState {
  profile: UserProfile | null;
  todos: TodoItem[];
  workouts: WorkoutSession[];
  books: BookItem[];
  screenTimeLogs: ScreenTimeLog[];
  journals: JournalEntry[];
  wakeLogs: WakeLog[];
  learningTopics: LearningTopic[];
}
