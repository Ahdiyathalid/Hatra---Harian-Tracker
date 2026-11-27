-- ============================================================================
-- HATRA (HARIAN TRACKER) - SUPABASE POSTGRESQL SCHEMA & SINGLE-DEVICE RLS
-- ============================================================================
-- Jalankan seluruh script ini di SQL Editor pada Dashboard Supabase Anda.
-- Fitur keamanan:
-- 1. Row Level Security (RLS) aktif di semua tabel (user hanya bisa akses data miliknya).
-- 2. Single-Device Session Binding via kolom `active_device_token` di tabel `profiles`.
-- 3. Fungsi RPC `verify_or_bind_device` dan `reset_user_hatra_data` untuk isolasi & reset bersih.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABEL PROFIL & PENGUNCIAN 1 PERANGKAT (SINGLE-DEVICE LOCK)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  nickname TEXT NOT NULL,
  active_device_token TEXT NOT NULL,
  device_label TEXT DEFAULT 'Primary Mobile/Web Device',
  theme_preference TEXT DEFAULT 'dark' CHECK (theme_preference IN ('light', 'dark')),
  daily_screen_limit_mins INTEGER DEFAULT 180,
  target_wake_time TEXT DEFAULT '05:00',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL TO-DO LIST HARIAN
CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Pribadi' CHECK (category IN ('Prioritas', 'Belajar', 'Kesehatan', 'Pribadi')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  completed BOOLEAN DEFAULT FALSE,
  due_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL OLAHRAGA (LARI, SEPEDA, RENANG)
CREATE TABLE IF NOT EXISTS public.workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sport_type TEXT NOT NULL CHECK (sport_type IN ('lari', 'sepeda', 'renang')),
  distance_km NUMERIC(6,2) DEFAULT 0,
  duration_mins INTEGER NOT NULL,
  pace_or_speed TEXT,
  pool_laps INTEGER DEFAULT 0,
  pool_length_m INTEGER DEFAULT 25,
  calories INTEGER DEFAULT 0,
  notes TEXT,
  workout_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL BACA BUKU & KNOWLEDGE VAULT
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  total_pages INTEGER NOT NULL CHECK (total_pages > 0),
  current_page INTEGER DEFAULT 0,
  status TEXT DEFAULT 'reading' CHECK (status IN ('reading', 'completed', 'wishlist')),
  key_takeaways JSONB DEFAULT '[]'::JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL PENGATUR JAM BERMAIN HP (SCREEN TIME MANAGER)
CREATE TABLE IF NOT EXISTS public.screen_time_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date DATE DEFAULT CURRENT_DATE,
  minutes_used INTEGER NOT NULL DEFAULT 0,
  app_category TEXT DEFAULT 'Sosial Media',
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL JOURNALING HARIAN & MOOD
CREATE TABLE IF NOT EXISTS public.journals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  mood TEXT DEFAULT 'tenang' CHECK (mood IN ('bersemangat', 'tenang', 'fokus', 'lelah', 'reflektif')),
  energy_level INTEGER DEFAULT 4 CHECK (energy_level BETWEEN 1 AND 5),
  gratitude_note TEXT,
  journal_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL PENGINGAT BANGUN (WAKE-UP TRACKER)
CREATE TABLE IF NOT EXISTS public.wake_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date DATE DEFAULT CURRENT_DATE,
  target_time TEXT NOT NULL,
  actual_time TEXT NOT NULL,
  delta_minutes INTEGER DEFAULT 0,
  status TEXT DEFAULT 'on_time' CHECK (status IN ('early', 'on_time', 'late')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABEL PROGRES BELAJAR (LEARNING ROADMAP & SESSIONS)
CREATE TABLE IF NOT EXISTS public.learning_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  category TEXT DEFAULT 'Skill & Teknologi',
  progress_percent INTEGER DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  minutes_spent INTEGER DEFAULT 0,
  next_milestone TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- AKTIFKAN ROW LEVEL SECURITY (RLS) DI SELURUH TABEL
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screen_time_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wake_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_logs ENABLE ROW LEVEL SECURITY;

-- Kebijakan Isolasi Data Ketat: User hanya dapat melihat & mengubah datanya sendiri
CREATE POLICY "Isolasi Profil Sendiri" ON public.profiles
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Isolasi Todos Sendiri" ON public.todos
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi Workouts Sendiri" ON public.workouts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi Books Sendiri" ON public.books
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi ScreenTime Sendiri" ON public.screen_time_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi Journals Sendiri" ON public.journals
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi WakeLogs Sendiri" ON public.wake_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Isolasi Learning Sendiri" ON public.learning_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- FUNGSI RPC: VERIFIKASI SINGLE-DEVICE & RESET AKUN BERSIH
-- ============================================================================
CREATE OR REPLACE FUNCTION public.verify_device_lock(p_device_token TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_stored_token TEXT;
BEGIN
  SELECT active_device_token INTO v_stored_token
  FROM public.profiles
  WHERE id = auth.uid();

  IF v_stored_token IS NULL THEN
    RETURN TRUE;
  END IF;

  RETURN v_stored_token = p_device_token;
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_user_hatra_data()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.todos WHERE user_id = auth.uid();
  DELETE FROM public.workouts WHERE user_id = auth.uid();
  DELETE FROM public.books WHERE user_id = auth.uid();
  DELETE FROM public.screen_time_logs WHERE user_id = auth.uid();
  DELETE FROM public.journals WHERE user_id = auth.uid();
  DELETE FROM public.wake_logs WHERE user_id = auth.uid();
  DELETE FROM public.learning_logs WHERE user_id = auth.uid();
  DELETE FROM public.profiles WHERE id = auth.uid();
END;
$$;
