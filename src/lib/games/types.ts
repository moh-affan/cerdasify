// Tipe bersama fitur Bermain (game edukasi). Game = engine (kode) + set (data di tabel game_sets).

export const GAME_ENGINES = [
  'MATH_SPRINT',
  'MEMORY_MATCH',
  'CROSSMATH',
  'CROSSWORD',
  'VOCAB_PICTURE',
  'QURAN_AYAT',
  // Keterampilan komputer
  'TYPING',
  'MOUSE_SKILL',
  // Arcade
  'BALLOON_POP',
  'CATCHER',
  'LANE_RUNNER',
  'TOWER_DEFENSE',
  'TYPING_RAIN',
] as const;

export const ARCADE_ENGINES: readonly GameEngine[] = ['BALLOON_POP', 'CATCHER', 'LANE_RUNNER', 'TOWER_DEFENSE', 'TYPING_RAIN'];
/** Game yang memakai papan ketik / arena mouse penuh. */
export const COMPUTER_ENGINES: readonly GameEngine[] = ['TYPING', 'TYPING_RAIN', 'MOUSE_SKILL'];
export type GameEngine = (typeof GAME_ENGINES)[number];

export const isGameEngine = (v: unknown): v is GameEngine =>
  typeof v === 'string' && (GAME_ENGINES as readonly string[]).includes(v);

export const ENGINE_INFO: Record<GameEngine, { label: string; emoji: string; howTo: string[] }> = {
  MATH_SPRINT: {
    label: 'Kilat Hitung',
    emoji: '⚡',
    howTo: [
      'Jawab soal sebanyak mungkin sebelum waktu habis.',
      'Ketik jawaban dengan tombol angka, lalu tekan ✓.',
      'Benar 3 kali berturut-turut, soal jadi lebih menantang!',
    ],
  },
  MEMORY_MATCH: {
    label: 'Kartu Kembar',
    emoji: '🃏',
    howTo: [
      'Buka dua kartu untuk mencari pasangannya.',
      'Kartu berpasangan tetap terbuka.',
      'Semakin sedikit langkah, semakin banyak bintang.',
    ],
  },
  CROSSMATH: {
    label: 'Silang Angka',
    emoji: '✖️',
    howTo: [
      'Isi kotak kosong agar semua persamaan mendatar dan menurun benar.',
      'Ketuk angka di bawah, lalu ketuk kotak kosong.',
      'Tekan "Cek" bila semua kotak sudah terisi.',
    ],
  },
  CROSSWORD: {
    label: 'TTS Kata',
    emoji: '🧩',
    howTo: [
      'Ketuk kotak, lalu ketik huruf jawaban sesuai petunjuk.',
      'Ketuk kotak yang sama sekali lagi untuk ganti arah (mendatar/menurun).',
      'Gunakan bantuan huruf bila buntu, tapi bintangmu berkurang.',
    ],
  },
  VOCAB_PICTURE: {
    label: 'Kosakata Bergambar',
    emoji: '🖼️',
    howTo: [
      'Kenali kata baru beserta gambar dan suaranya.',
      'Jawab tantangan: pilih kata, pilih gambar, atau susun hurufnya.',
      'Kata yang sering salah akan muncul lagi agar cepat hafal.',
    ],
  },
  QURAN_AYAT: {
    label: 'Tantangan Ayat Juz 30',
    emoji: '📖',
    howTo: [
      'Baca petunjuk atau potongan ayat Al-Qur’an Juz 30 dengan teliti.',
      'Ketuk pill jawaban untuk memilih ayat atau mengisi kata yang hilang.',
      'Semakin tinggi level, cakupan surat makin luas dan tantangan makin seru!',
    ],
  },
  TYPING: {
    label: 'Ketik Cepat',
    emoji: '⌨️',
    howTo: [
      'Letakkan telunjuk kiri di F dan telunjuk kanan di J.',
      'Ketik huruf yang menyala. Warna tombol menunjukkan jari yang dipakai.',
      'Utamakan ketepatan dulu, kecepatan akan menyusul!',
    ],
  },
  MOUSE_SKILL: {
    label: 'Jago Mouse',
    emoji: '🖱️',
    howTo: [
      'Baca perintah di atas: klik, klik dua kali, klik kanan, atau seret.',
      'Arahkan mouse ke gambar, lalu lakukan perintahnya.',
      'Tanpa mouse? Ketuk, ketuk dua kali, tekan lama, atau seret dengan jari.',
    ],
  },
  BALLOON_POP: {
    label: 'Balon Hitung',
    emoji: '🎈',
    howTo: [
      'Lihat aturan di atas, mis. "Kelipatan 3".',
      'Ketuk balon yang sesuai aturan sebelum terbang hilang.',
      'Benar beruntun = combo ×2 dan ×3! Aturan berganti setiap beberapa detik.',
    ],
  },
  CATCHER: {
    label: 'Tangkap Benda',
    emoji: '🧺',
    howTo: [
      'Geser keranjang ke kiri-kanan (seret jari atau tombol panah).',
      'Tangkap benda yang sesuai aturan, hindari yang tidak sesuai.',
      'Menangkap benda yang salah mengurangi nyawa ❤️.',
    ],
  },
  LANE_RUNNER: {
    label: 'Lari Jawaban',
    emoji: '🏃',
    howTo: [
      'Baca soal di atas, lalu pindah ke jalur dengan jawaban yang benar.',
      'Ketuk jalur, geser layar, atau pakai tombol panah.',
      'Larimu makin cepat! Gerbang yang salah mengurangi nyawa ❤️.',
    ],
  },
  TOWER_DEFENSE: {
    label: 'Jaga Benteng',
    emoji: '🏰',
    howTo: [
      'Robot pembawa soal berjalan menuju benteng.',
      'Ketik jawaban soal untuk menghentikan robotnya.',
      'Di akhir gelombang datang robot BOS dengan soal cerita!',
    ],
  },
  TYPING_RAIN: {
    label: 'Hujan Kata',
    emoji: '🌧️',
    howTo: [
      'Kata berjatuhan dari langit. Ketik sebelum menyentuh tanah!',
      'Huruf pertama memilih katanya, lalu selesaikan sampai habis.',
      'Salah pilih kata? Tekan Backspace (⌫) untuk melepasnya.',
    ],
  },
};

export type Op = '+' | '-' | '×' | '÷' | '²' | '√';
export const OPS: readonly Op[] = ['+', '-', '×', '÷', '²', '√'];

/** Satu kata bergambar (dek kosakata / kartu). */
export interface VocabCard {
  word: string;
  meaning: string;
  emoji: string;
}

/** Pasangan bebas untuk Kartu Kembar mode CUSTOM. */
export interface CustomPair {
  a: string;
  b: string;
}

// ─── Konfigurasi per engine ─────────────────────────────────────────────────

export interface MathSprintConfig {
  /** ARITH = operasi hitung; MAKE_TARGET = pasangan jumlah target; COMPARE = <,=,>; TIU = persen & pecahan */
  mode: 'ARITH' | 'MAKE_TARGET' | 'COMPARE' | 'TIU';
  durationSec: number;
  ops: Op[];
  /** Batas hasil +/− pada level 1 dan level 5 */
  max: number;
  maxCap: number;
  /** Batas faktor ×/÷/²/√ pada level 1 dan level 5 */
  factorMax?: number;
  factorCap?: number;
  allowNegative?: boolean;
  target?: number;
  /** Ambang jumlah benar untuk ★, ★★, ★★★ (★★★ juga butuh akurasi ≥ 80%) */
  stars: [number, number, number];
}

export interface MemoryConfig {
  pairMode: 'WORD_EMOJI' | 'WORD_MEANING' | 'EXPR_RESULT' | 'NUMBER_DOTS' | 'CUSTOM';
  pairs: number;
  /** Ucapkan kata Inggris saat kartu dibuka */
  speak?: boolean;
  ops?: Op[];
  max?: number;
  /** CONTENT_VOCAB = kartu diambil dari kosakata satu bacaan (?konten=slug) */
  source?: 'ITEMS' | 'CONTENT_VOCAB';
}

export interface CrossMathConfig {
  rounds: number;
  ops: Op[];
  max: number;
  /** Jumlah kotak kosong per puzzle (dari 9 angka) */
  hidden: number;
  /** true = tersedia bank angka (tanpa keypad) */
  bank: boolean;
  allowNegative?: boolean;
}

export interface CrosswordConfig {
  lang: 'en' | 'id';
  speak?: boolean;
}

export const VOCAB_MODES = ['LOOK_PICK', 'LISTEN_PICK', 'SPELL', 'TYPE'] as const;
export type VocabMode = (typeof VOCAB_MODES)[number];

export interface VocabConfig {
  roundSize: number;
  newPerRound: number;
  modes: VocabMode[];
  /** Jumlah pilihan pada mode pilih (3 atau 4) */
  options: number;
  speak: boolean;
}

export const QURAN_AYAT_MODES = ['LENGKAPI_AYAT', 'SAMBUNG_AYAT', 'TEBAK_AYAT', 'SEBUT_AYAT'] as const;
export type QuranAyatMode = (typeof QURAN_AYAT_MODES)[number];

export interface QuranAyatConfig {
  mode: QuranAyatMode;
  /** Nomor level (1–5) */
  level: number;
  /** Rentang nomor surat Juz 30 (78–114, inklusif) */
  surahMin: number;
  surahMax: number;
  /** Jumlah soal per sesi */
  rounds: number;
  /** Jumlah pilihan pill untuk TEBAK_AYAT / SAMBUNG_AYAT / SEBUT_AYAT (3–4) */
  options?: number;
  /** Target tebakan untuk TEBAK_AYAT: nama surat saja atau surat + nomor ayat */
  guessTarget?: 'SURAH' | 'SURAH_AYAT';
  /** Untuk LENGKAPI_AYAT: jumlah minimal & maksimal kata yang hilang */
  blankMin?: number;
  blankMax?: number;
  /** Untuk LENGKAPI_AYAT: jumlah pill kata pengecoh tambahan */
  distractors?: number;
  /** Tampilkan transliterasi Latin */
  showLatin?: boolean;
  /** Tampilkan terjemahan bahasa Indonesia */
  showMeaning?: boolean;
  /** Tampilkan nama surat di soal Sambung Ayat */
  showSurahHint?: boolean;
  /** Slug level berikutnya (opsional, untuk tombol lanjut level) */
  nextSlug?: string;
}

export const TYPING_MODES = ['KEYS', 'WORDS', 'TEXT'] as const;

export interface TypingConfig {
  /** KEYS = rangkaian huruf dari `keys`; WORDS = kata bergambar; TEXT = kalimat (huruf besar & tanda baca dinilai) */
  mode: (typeof TYPING_MODES)[number];
  /** Bahasa isi (untuk pengucapan kata) */
  lang: 'id' | 'en';
  /** Jumlah rangkaian/kata/kalimat per permainan */
  rounds: number;
  keys?: string;
  groupLen?: number;
  /** Karakter per menit minimal untuk ★★ dan ★★★ */
  targetCpm: [number, number];
  /** Tampilkan petunjuk jari */
  showFinger?: boolean;
  /** Ucapkan kata setelah selesai diketik */
  speak?: boolean;
}

/** Satu kalimat latihan mengetik. */
export interface TypingText {
  text: string;
  note?: string;
}

export interface TypingRainConfig {
  source: 'KEYS' | 'WORDS';
  keys?: string;
  durationSec: number;
  pace: 'slow' | 'normal' | 'fast';
  hearts: number;
}

export const MOUSE_TASKS = ['CLICK', 'DOUBLE', 'RIGHT', 'DRAG'] as const;
export type MouseTaskKind = (typeof MOUSE_TASKS)[number];

export interface MouseConfig {
  tasks: MouseTaskKind[];
  rounds: number;
  size: 'big' | 'medium' | 'small';
  /** Rata-rata detik per tugas maksimal untuk ★★ dan ★★★ */
  avgSec: [number, number];
}

export type GameConfig =
  | TypingConfig
  | TypingRainConfig
  | MouseConfig
  | MathSprintConfig
  | MemoryConfig
  | CrossMathConfig
  | CrosswordConfig
  | VocabConfig
  | QuranAyatConfig
  | import('./arcade').FallingConfig
  | import('./arcade').RunnerConfig
  | import('./arcade').DefenseConfig;

// ─── TTS Kata ───────────────────────────────────────────────────────────────

export interface CrosswordWord {
  answer: string;
  clue: string;
  emoji?: string;
}

export interface CrosswordEntry {
  num: number;
  dir: 'A' | 'D';
  row: number;
  col: number;
  answer: string;
  clue: string;
  emoji?: string;
}

export interface CrosswordLayout {
  rows: number;
  cols: number;
  entries: CrosswordEntry[];
}

/** items_json engine CROSSWORD: daftar kata sumber + tata letak hasil generator. */
export interface CrosswordItems {
  words: CrosswordWord[];
  layout: CrosswordLayout;
}

/** Versi tata letak yang aman dikirim ke browser (tanpa jawaban). */
export interface PublicCrosswordEntry {
  num: number;
  dir: 'A' | 'D';
  row: number;
  col: number;
  length: number;
  clue: string;
  emoji?: string;
}

export interface PublicCrossword {
  rows: number;
  cols: number;
  entries: PublicCrosswordEntry[];
}

// ─── Hasil ──────────────────────────────────────────────────────────────────

export interface GameResult {
  score: number;
  correct: number;
  total: number;
  stars: number;
}

/** Data set game yang dikirim ke halaman main. */
export interface PlayableSet {
  id: string;
  slug: string;
  engine: GameEngine;
  title: string;
  description: string | null;
  coverEmoji: string | null;
  config: GameConfig;
  /** Isi sesuai engine; untuk CROSSWORD berupa PublicCrossword (tanpa jawaban) */
  items: unknown;
  /** Konteks tambahan (slug bacaan untuk kartu kosakata bacaan) */
  context: string | null;
}
