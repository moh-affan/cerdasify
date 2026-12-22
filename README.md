# Cerdasify 🎓

> **Platform Web Latihan Soal & Simulasi Ujian Profesional (Olimpiade, TKA, CPNS, UTBK-SNBT)**
> Cepat, Ringan (*Lightweight*), Mobile-Friendly, Aman, dan Siap Digunakan.

---

## 📌 Sekilas Tentang Cerdasify

**Cerdasify** adalah sistem aplikasi web fullstack modern berbasis **Next.js 16 (App Router)** dan **PostgreSQL** (Supabase atau server PostgreSQL mana pun) yang dirancang untuk kebutuhan latihan soal mandiri serta simulasi ujian berskala profesional. Platform ini dilengkapi **3.904 butir soal** dalam **169 paket** (olimpiade Matematika, Sains, dan Bahasa Inggris; OSN; profiling ASN; dan simulasi CPNS SKD), ditambah Pustaka Belajar untuk anak.

Cerdasify berfokus pada pengalaman pengguna yang **bersih, elegan, dan tanpa distraksi**, dengan performa instan di ponsel pintar (smartphone) maupun komputer desktop tanpa memberatkan kuota internet atau memori perangkat.

---

## ✨ Fitur Unggulan

### 1. Bank Soal & Konten Lengkap (3.904 Soal, 169 Paket)
- **Olimpiade Matematika:** PRISMA 2024/2025, CEO 2025, ORION 2025/2026, IMOCSEA, OSN SD (97 soal hasil rekonstruksi dari buku sumber), Buku Soal Sesi 1–5/13/21, Aljabar Marathon 100.
- **Olimpiade Sains & Bahasa Inggris:** PRISMA, CEO, JSO 2025, KMSI 2024–2026, dan latihan Level 1–2 (penyisihan & provinsi), lengkap dengan gambar asli naskah.
- **ASN/CPNS:** SJT Manajerial, Sosio-Kultural BerAKHLAK, Potensi Kognitif, Literasi Digital, Mini CPNS SKD.
- Seluruh bank soal disimpan di repo (`src/db/seed-data/question-bank/`) dan diaudit ulang Oktober 2026 (kunci dihitung ulang, gambar & wacana dicocokkan dengan naskah sumber).
- **Dukungan Soal Bergambar (Rich Media & Lightbox):**
  - Gambar pada teks pertanyaan, opsi jawaban, dan penjelasan pembahasan.
  - Fitur **Lightbox Zoom**: klik gambar pada soal untuk memperbesar secara interaktif tanpa merusak tata letak.
  - Endpoint upload gambar mandiri di panel admin (`/api/admin/upload-image`) dengan validasi tipe file dan ukuran.
- **Formula Matematika & Sains (LaTeX, KaTeX, AsciiMath):**
  - Formula sebaris (`$...$`) dan formula blok (`$$...$$`).
  - Mendukung pecahan kompleks, akar bertingkat, matriks, limit, integral, serta notasi kimia/fisika.
  - Editor Admin dilengkapi **Live Math Preview** dan **Toolbar Rumus Cepat**.
  - Responsif di layar HP dengan auto-scroll mendatar (*no layout blowout*).
- **Pilihan Ganda & Soal Berbobot:**
  - Pilihan ganda standar (A–E) dan pilihan ganda kompleks.
  - **Soal berbobot** (SJT/TKP): tidak ada benar/salah mutlak, setiap opsi bernilai 1–5 poin; hasil menampilkan perolehan poin dan alasan setiap bobot.

### 1b. Pustaka Belajar (Daily English Reading)
- Bacaan harian bahasa Inggris berjenjang mengikuti Fase Kurikulum Merdeka (SD → SMP → lanjut) dengan level CEFR. Fase A memiliki **365 bacaan** (satu per hari selama setahun) dengan tokoh dan tata bahasa yang naik bertahap.
- Kosakata yang bisa diketuk, audio per kalimat (Web Speech API), terjemahan, analisis grammar, dan kuis pemahaman yang dinilai di server.
- Pendidikan Agama Islam: 11 doa harian & 7 surat pendek dengan teks Arab berharakat, latin, dan terjemahan.
- Cerita pendek berpesan moral, ensiklopedia anak, dan materi Matematika kelas 1–2 (dengan suara pembaca bahasa Indonesia).
- Materi Matematika SD kelas 3 sampai SMA/UTBK: rumus (geometri, aljabar, trigonometri, kalkulus), trik hitung cepat (kali 11, kuadrat berakhiran 5, persen berantai, deret TIU), dan teori (bilangan prima, KPK/FPB, Pythagoras, teorema sudut), lengkap dengan KaTeX dan kuis.
- Materi & trik KMSI dan JSO Matematika Level 1–2 yang mengikuti tipe soal paket KMSI 2024 dan JSO 2026 di bank soal.
- Materi & trik Olimpiade Matematika SD per babak (Penyisihan → Semifinal/Provinsi → Final Nasional & OSN), disusun dari tipe soal PRISMA, CEO, ORION, OSN, dan IMOCSEA di bank soal.
- Bacaan Fase B, materi IPA & Bahasa Indonesia, contoh pidato dengan mode latihan teleprompter, dan komik edukasi.
- Editor konten di panel admin (`/admin/konten`): tulis/ubah bacaan, materi, pidato, dan komik tanpa menyentuh kode.
- Dasbor Orang Tua (`/orang-tua`): buat akun anak dan pantau streak, bacaan, skor kuis, serta aktivitas 7 hari terakhir.
- Streak membaca harian & progres per pengguna. Seed konten: `npm run seed:learning`.

### 1c. Bermain (Game Edukasi)
- **69 set game** di `/bermain` per fase: ⚡ Kilat Hitung (math sprint adaptif, termasuk hitung cepat TIU), 🃏 Kartu Kembar (flip card kata ↔ gambar/arti, soal ↔ hasil, angka ↔ benda, rumus geometri), ✖️ Silang Angka (teka-teki silang persamaan), 🧩 TTS Kata (istilah matematika, IPA, kosakata Inggris), dan 🖼️ Kosakata Bergambar (14 dek, hafalan berjarak Leitner, suara TTS).
- **🕹️ Arcade (24 set):** 🎈 Balon Hitung (pecahkan balon sesuai aturan: kelipatan, genap/ganjil, hasil hitung, kategori), 🧺 Tangkap Benda (hewan, mengapung/tenggelam, makanan sehat, angka), 🏃 Lari Jawaban (lari ke jalur jawaban benar: hitung, TIU, kosakata, dengar & pilih), dan 🏰 Jaga Benteng (ketik jawaban untuk menghentikan robot; bos membawa soal cerita). Ronde 60–90 detik, combo ×2/×3, nyawa ❤️.
- **💻 Keterampilan komputer (35 set, mapel Informatika):** ⌨️ Ketik Cepat (posisi jari, kata, kalimat, dan paragraf bahasa Indonesia & Inggris), 🌧️ Hujan Kata (ketik kata yang jatuh), 🖱️ Jago Mouse (klik, klik dua kali, klik kanan, seret), serta kartu perangkat, pintasan keyboard, dan alat masukan/keluaran. Papan ketik layar tersedia untuk ponsel/tablet.
- Ringan: tanpa game engine; emoji sebagai gambar, efek suara via Web Audio, tiap game dimuat terpisah. Bisa dimainkan tamu; skor tersimpan setelah masuk akun.
- Skor **dinilai ulang di server** dari seed + log jawaban (skor dari klien diabaikan); jawaban TTS tidak pernah dikirim ke browser. Game arcade memakai jadwal deterministik + replay log aksi (ketukan, posisi keranjang, jalur, jawaban) yang sama di klien & server.
- Terintegrasi: streak gabungan membaca/bermain, tombol "Main Kartu Kembar" di akhir bacaan, statistik & **batas waktu bermain harian** di Dasbor Orang Tua, editor set game di `/admin/game`.
- Seed: `npm run seed:games` · ekspor editan admin: `npm run games:export` · uji logika: `npm run test:games`.

### 2. Engine Ujian & Mode Pengerjaan Fleksibel
- **Mode Latihan Mandiri (Bisa Dijeda / Pausable Practice Mode):**
  - Dilengkapi tombol **Jeda (Pause)** dan **Lanjutkan (Resume)**.
  - Saat jeda diaktifkan, sisa waktu tersimpan aman di database dan konten soal ditutup tirai pelindung (*screen blackout overlay*) guna menjaga fokus dan integritas latihan.
  - Pembahasan dan status jawaban dapat ditelaah secara mendalam.
- **Mode Simulasi / Ujian CAT BKN & UTBK:**
  - Countdown timer dengan sinkronisasi waktu server anti-manipulasi.
  - Grid navigasi nomor soal cepat dengan penanda status (Dijawab, Ragu-ragu, Kosong).
  - Sinkronisasi otomatis (*optimistic background auto-save*) setiap opsi dipilih.
  - Konfirmasi submit akhir dan proteksi auto-submit saat waktu habis.
- **Integritas & Keamanan Ujian (Anti-Leak):**
  - Kunci jawaban dan bobot skor **DILARANG KERAS dan TIDAK PERNAH dikirim ke browser client** selama sesi ujian aktif.
  - Penilaian dilakukan 100% di server (*server-side grading*).

### 3. Impor Massal Soal & Peserta (Excel & CSV)
- Unggah ratusan soal sekaligus menggunakan file format **Excel (`.xlsx`)** atau **CSV (`.csv`)**.
- Validasi cerdas: mendeteksi baris rusak, opsi kosong, atau kesalahan format kunci sebelum tersimpan.
- Dilengkapi template resmi yang dapat diunduh langsung dari menu admin.

### 4. Multi-User & Role-Based Access Control (RBAC)
- **Super Admin:** Akses penuh seluruh sistem, bank soal, manajemen paket, manajemen user, dan impor/ekspor.
- **Admin / Pengajar:** Kurasi bank soal, pembuatan soal baru, dan peninjauan statistik.
- **User / Siswa:** Mengakses katalog paket, mengerjakan ujian/latihan, dan memantau riwayat progres.

### 5. Arsitektur Ringan & Aman
- Basis data **PostgreSQL** (Supabase atau server PostgreSQL mana pun) dengan Drizzle ORM dan transaksi atomik.
- Penilaian 100% di server, validasi waktu ujian di server, kunci jawaban tidak pernah dikirim ke browser selama ujian berlangsung.
- Unggahan gambar tervalidasi (JPEG/PNG/WebP, maks. 5MB, cek isi file) dan tersimpan di Supabase Storage.

---

## 🔑 Akun

- **Super Admin** dibuat dari env `DEFAULT_ADMIN_USERNAME` dan `DEFAULT_ADMIN_PASSWORD` saat `npm run seed` bila belum ada; login dengan kredensial env selalu berhasil dan menyinkronkan akun tersebut (gunakan password kuat, jangan di-commit).
- Akun guru dan peserta dibuat oleh Super Admin lewat menu **Pengguna** atau impor massal (password acak dibuat sistem).
- Akun demo (`guru_olimpiade`, `peserta_budi`) **tidak** memiliki password bawaan. Untuk lingkungan uji, jalankan seed dengan `SEED_DEMO_USERS=true`, `DEMO_ADMIN_PASSWORD`, dan `DEMO_USER_PASSWORD` di env.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, React Server Components)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [Lucide Icons](https://lucide.dev/)
- **Math Engine:** [KaTeX](https://katex.org/)
- **Database:** PostgreSQL (Supabase) via [`postgres`](https://github.com/porsager/postgres) + Drizzle ORM
- **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
- **Session & Auth:** Encrypted HttpOnly Cookies
- **Data Parser:** `xlsx` (SheetJS) & `csv-parse`

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### 1. Prasyarat
- Node.js versi 22 atau lebih baru
- npm / pnpm / yarn
- PostgreSQL 14+ (Supabase, Neon, server sendiri, atau Docker lokal). Supabase **tidak wajib**: seluruh isi database bisa dibangun ulang dari repo ini.

### 2. Instalasi Dependensi
```bash
git clone https://github.com/username/cerdasify.git
cd cerdasify
npm install
```

### 3. Konfigurasi Environment Variable
Salin berkas `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```

Isi konfigurasi pada `.env.local`:
```env
# PostgreSQL apa saja. Contoh Docker lokal (lihat langkah 4):
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/cerdasify"

# Session & Security (string acak minimal 32 karakter)
SESSION_SECRET="<string-acak-panjang>"

# Akun Super Admin Awal
DEFAULT_ADMIN_USERNAME="superadmin"
DEFAULT_ADMIN_PASSWORD="<password-kuat-anda>"

# Opsional: Supabase Storage untuk gambar yang diunggah lewat panel admin.
# Bila kosong, unggahan disimpan ke public/uploads/ (ikut repo).
# NEXT_PUBLIC_SUPABASE_URL=...
# SUPABASE_SERVICE_ROLE_KEY=...
```

### 4. Membangun Database dari Nol
Semua konten (kategori, topik, 169 paket, 3.904 soal + opsi + urutan soal per paket, Pustaka Belajar, set game) tersimpan di `src/db/seed-data/`, dan semua gambarnya di `public/` — tidak ada yang hanya tersimpan di Supabase. Tiga perintah berikut membangun database kosong menjadi identik dengan produksi (diverifikasi November 2026: 12 tabel konten, 36.565 baris, sama persis):

```bash
# (opsional) PostgreSQL lokal via Docker
docker run -d --name cerdasify-db -e POSTGRES_PASSWORD=<password> -e POSTGRES_DB=cerdasify -p 5432:5432 postgres:16-alpine

npm run seed            # migrasi skema + Super Admin + bank soal (src/db/seed-data/question-bank)
npm run seed:learning   # Pustaka Belajar (mata pelajaran, bacaan, kosakata, kuis)
npm run seed:games      # set game edukasi (butuh tabel mata pelajaran dari seed:learning)
```

Data pengguna (akun, hasil ujian, progres membaca, sesi game) tidak ada di repo; pindahkan dengan `npm run db:backup` / `npm run db:restore` bila perlu.

**Agar repo tetap menjadi sumber kebenaran**, setiap perubahan konten lewat panel admin wajib diekspor lalu di-commit:
```bash
npm run bank:export     # soal & paket -> src/db/seed-data/question-bank/
npm run games:export    # set game -> src/db/seed-data/games/admin-overrides.json
```
Konten Pustaka Belajar yang diedit lewat panel admin (`edited_at` terisi) belum punya ekspor otomatis: salin perubahannya ke berkas `src/db/seed-data/learning/` yang sesuai.

### 5. Menjalankan Server
```bash
# Menjalankan dalam mode development
npm run dev

# Atau build untuk mode production
npm run build
npm start
```
Buka browser dan buka alamat **`http://localhost:3000`**.

---

## 📂 Struktur Direktori Proyek

```
cerdasify/
├── data/                      # Berkas lokal (cadangan) - tidak di-commit
├── public/                    # Aset statis publik
│   ├── templates/             # Berkas template resmi impor (.xlsx, .csv)
│   └── uploads/               # Berkas gambar stimulus soal & opsi
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/login/      # Halaman Autentikasi / Login
│   │   ├── (dashboard)/       # Katalog Paket Soal, Riwayat, & Telaah Hasil
│   │   ├── (exam)/            # Antarmuka Ujian Khusus (Fokus Bebas Distraksi)
│   │   ├── admin/             # Panel Super Admin & Pengajar
│   │   │   ├── bank-soal/     # Bank Soal, Form Tambah Soal, KaTeX Toolbar
│   │   │   ├── packages/      # Pengaturan Paket Ujian & Waktu
│   │   │   ├── import/        # Impor Massal Soal & Peserta
│   │   │   └── users/         # Manajemen Akun Pengguna
│   │   └── api/               # Server Route Handlers (Auth, Exam, Admin, Upload)
│   ├── components/            # Komponen UI Reusable
│   │   ├── admin/             # MathEditorToolbar, FileUploader, Form Controls
│   │   ├── exam/              # ExamTimer, ExamGridNav, OptionItem, ExamConfirmModal
│   │   ├── katex/             # MathRenderer (LaTeX parser aman)
│   │   └── ui/                # Button, Modal, Card, Input
│   ├── db/                    # Drizzle ORM Schema, koneksi PostgreSQL, migrasi & seeder
│   ├── lib/                   # Autentikasi Session, Parser Spreadsheet, Engine Skor
│   └── types/                 # Definisi Tipe TypeScript Global
├── DOCS_PANDUAN_PENGGUNAAN.md # Panduan Lengkap Pengguna & Operator
├── DOCS_DEVELOPMENT.md        # Panduan Arsitektur & Rekayasa Developer
├── PRD.md                     # Product Requirements Document
├── AGENTS.md                  # Panduan Teknis & Standar Agen AI
└── README.md                  # Dokumentasi Ringkas Proyek Ini
```

---

## 📚 Dokumentasi Lanjutan

Untuk panduan mendalam, silakan baca dokumentasi pendukung berikut:
- **[Panduan Penggunaan Lengkap (User Guide)](file:///home/affan/projects/cerdasify/DOCS_PANDUAN_PENGGUNAAN.md)** — Panduan langkah demi langkah bagi Peserta, Pengajar, dan Super Admin.
- **[Panduan Pengembangan & Arsitektur (Developer Guide)](file:///home/affan/projects/cerdasify/DOCS_DEVELOPMENT.md)** — Arsitektur sistem, skema PostgreSQL, pola anti-leak, dan referensi REST API.
- **[Product Requirements Document (PRD)](file:///home/affan/projects/cerdasify/PRD.md)** — Spesifikasi produk, kebutuhan fungsional, dan skema data.
- **[Development Guidelines (AGENTS.md)](file:///home/affan/projects/cerdasify/AGENTS.md)** — Standar pengkodean, konvensi KaTeX, dan checklist verifikasi.

---

## 📄 Lisensi
Didistribusikan di bawah Lisensi MIT. Bebas digunakan dan dikembangkan untuk kepentingan bimbingan belajar, sekolah, dan komunitas pendidikan.

