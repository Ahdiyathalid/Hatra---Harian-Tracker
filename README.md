# HaTra — Harian Tracker (Personal Life Operating System)

**HaTra** adalah aplikasi pendamping kehidupan sehari-hari berarsitektur modular dengan desain **Asymmetrical Bento Blur**, animasi **Framer Motion**, dual-theme (*Light Alabaster* & *Dark Obsidian*), dukungan **PWA (Progressive Web App)** untuk semua ukuran layar HP, serta keamanan **Single-Device Isolation**.

---

## Struktur Folder & Arsitektur Kode

```text
hatra-harian-tracker/
├── public/
│   ├── icon.svg                     # Ikon vektor adaptif HaTra
│   ├── manifest.json                # Konfigurasi PWA (Installable ke Home Screen HP)
│   └── sw.js                        # Service Worker untuk caching & offline speed
├── supabase/
│   └── schema.sql                   # Skema PostgreSQL lengkap + RLS + Single-Device Lock RPC
├── src/
│   ├── app/
│   │   ├── globals.css              # Sistem Bento Blur, variabel tema, View Transitions API
│   │   ├── layout.tsx               # Tipografi Plus Jakarta Sans & JetBrains Mono
│   │   └── page.tsx                 # Orkestrator utama aplikasi & pengaman 1-device
│   ├── components/
│   │   ├── AccountModal.tsx         # Pengaturan identitas, backup JSON, & Reset Akun total
│   │   ├── BottomNav.tsx            # Navigasi dock mengambang dengan animasi spring
│   │   ├── CinematicSplash.tsx      # Layar loading awal animatif & colorful
│   │   ├── OnboardingSetup.tsx      # Setup Nama Lengkap, Nama Panggilan & Device Lock
│   │   └── TopBar.tsx               # Header notifikasi, switcher tema & menu akun
│   ├── features/
│   │   ├── home/
│   │   │   └── HomeDashboard.tsx    # HaTra Harmony Ring, Companion Engine & Bento Overview
│   │   ├── activity/
│   │   │   └── ActivityView.tsx     # To-Do List Harian & Olahraga (Lari, Sepeda, Renang)
│   │   ├── focus/
│   │   │   └── FocusView.tsx        # Screen Time Manager, Detox Lock, Belajar & Baca Buku
│   │   └── reflection/
│   │       └── ReflectionView.tsx   # Pengingat Bangun, Morning Anchor & Daily Journaling
│   ├── lib/
│   │   ├── companion.ts             # Kalkulator HaTra Harmony Index & Sapaan Kontekstual
│   │   ├── device-security.ts       # Kriptografi token pengunci 1 perangkat (Single-Device)
│   │   ├── storage.ts               # Local-First Vault + sinkronisasi otomatis Supabase
│   │   └── supabase.ts              # Klien koneksi Supabase
│   └── types/
│       └── hatra.ts                 # Definisi tipe TypeScript seluruh modul
├── .env.example                     # Template konfigurasi environment
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## Cara Menjalankan Proyek (Dari 0% ke 100%)

### 1. Instalasi Dependensi Lokal
Ekstrak file ZIP ini, buka terminal di dalam folder `hatra-harian-tracker`, lalu jalankan:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser. Aplikasi langsung siap digunakan dengan penyimpanan **Local-First Vault** yang terenkripsi di perangkat.

### 2. Menghubungkan Backend Cloud & Keamanan Database (Supabase)
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor** di dashboard Supabase, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
3. Salin file `.env.example` menjadi `.env.local`, lalu isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### 3. Deploy ke Production & Install di HP (PWA)
1. Push folder proyek ini ke repositori GitHub.
2. Hubungkan repositori ke **Vercel** dan tambahkan environment variables dari `.env.local`.
3. Buka URL Vercel di Chrome (Android) atau Safari (iOS), lalu pilih **"Add to Home Screen / Instal Aplikasi"** untuk mendapatkan tampilan layar penuh seperti aplikasi native.

### 4. Panduan Upgrade Jangka Panjang
* **Menambah Fitur Baru:** Buat folder baru di dalam `src/features/<nama-fitur>` dan tambahkan tab baru di `src/components/BottomNav.tsx` tanpa mengubah logika modul lain.
* **Membungkus ke APK Android Native:** Tambahkan `@capacitor/core` dan `@capacitor/android` di masa depan untuk menghasilkan file `.apk` siap distribusi.
