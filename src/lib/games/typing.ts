// Belajar mengetik: Ketik Cepat (TYPING) dan Hujan Kata (TYPING_RAIN).
// Seperti engine lain, isi permainan dibuat deterministik dari seed; log = tombol yang ditekan bercap waktu
// permainan (ms, tanpa jeda), dan fungsi replay yang sama dipakai klien (tampilan) serta server (penilaian).

import { comboMultiplier } from './arcade';
import { pick, randInt, rngFor, shuffle } from './rng';
import type { GameResult, TypingConfig, TypingRainConfig, TypingText, VocabCard } from './types';

// ─── Papan ketik QWERTY & posisi jari ───────────────────────────────────────

export type Finger = 'L5' | 'L4' | 'L3' | 'L2' | 'R2' | 'R3' | 'R4' | 'R5' | 'T';

export const FINGER_LABEL: Record<Finger, string> = {
  L5: 'kelingking kiri',
  L4: 'jari manis kiri',
  L3: 'jari tengah kiri',
  L2: 'telunjuk kiri',
  R2: 'telunjuk kanan',
  R3: 'jari tengah kanan',
  R4: 'jari manis kanan',
  R5: 'kelingking kanan',
  T: 'ibu jari',
};

export const DIGIT_ROW = '1234567890-';
export const LETTER_ROWS = ['qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./'] as const;

const FINGER_KEYS: Record<Finger, string> = {
  L5: '1qaz',
  L4: '2wsx',
  L3: '3edc',
  L2: '45rtfgvb',
  R2: '67yuhjnm',
  R3: '8ik,',
  R4: '9ol.',
  R5: "0-p;'/",
  T: ' ',
};

const FINGER_OF = new Map<string, Finger>();
for (const [finger, keys] of Object.entries(FINGER_KEYS)) for (const k of keys) FINGER_OF.set(k, finger as Finger);

/** Karakter yang diketik dengan Shift pada tata letak QWERTY (US, dipakai umum di Indonesia). */
export const SHIFTED: Record<string, string> = {
  '1': '!',
  '9': '(',
  '0': ')',
  ';': ':',
  "'": '"',
  '/': '?',
};
const UNSHIFT = new Map(Object.entries(SHIFTED).map(([k, v]) => [v, k]));

export interface KeyInfo {
  key: string;
  shift: boolean;
  finger: Finger;
}

/** Tombol fisik, Shift, dan jari untuk satu karakter; null bila karakter tidak didukung. */
export function keyInfo(ch: string): KeyInfo | null {
  const lower = ch.toLowerCase();
  const base = UNSHIFT.get(ch) ?? lower;
  const finger = FINGER_OF.get(base);
  return finger ? { key: base, shift: base !== ch, finger } : null;
}

export const isTypeable = (text: string) => text.length > 0 && [...text].every((c) => keyInfo(c) !== null);

/** Karakter hasil menekan tombol di papan ketik layar. */
export const shiftKey = (key: string) => SHIFTED[key] ?? key.toUpperCase();

// ─── Ketik Cepat ────────────────────────────────────────────────────────────

export interface TypingPrompt {
  text: string;
  note?: string;
  emoji?: string;
}

// Rangkaian huruf acak tidak boleh membentuk kata yang tidak pantas untuk anak
const BLOCKED = ['asu', 'tai', 'ass', 'sex', 'tit', 'cum', 'fag', 'fuk', 'fuc', 'shit', 'anj', 'bab', 'kon', 'mem', 'nge', 'jan', 'gay', 'dik', 'dic'];

function letterGroup(rng: () => number, keys: string, len: number): string {
  for (let tries = 0; tries < 200; tries++) {
    let out = '';
    while (out.length < len) {
      const c = pick(rng, [...keys]);
      // Tombol yang sama paling banyak dua kali berturut-turut
      if (out.length >= 2 && out[out.length - 1] === c && out[out.length - 2] === c) continue;
      out += c;
    }
    if (new Set(out).size > 1 && !BLOCKED.some((b) => out.includes(b))) return out;
  }
  return Array.from({ length: len }, (_, i) => keys[i % keys.length]).join('');
}

export function buildTypingPrompts(seed: number, cfg: TypingConfig, items: unknown): TypingPrompt[] {
  const rng = rngFor(seed, 'typing');
  if (cfg.mode === 'KEYS') {
    return Array.from({ length: cfg.rounds }, () => ({ text: letterGroup(rng, cfg.keys ?? 'fj', cfg.groupLen ?? 4) }));
  }
  const pool: TypingPrompt[] =
    cfg.mode === 'WORDS'
      ? ((items as VocabCard[]) ?? []).map((v) => ({ text: v.word.toLowerCase(), note: v.meaning, emoji: v.emoji }))
      : ((items as TypingText[]) ?? []).map((t) => ({ text: t.text, ...(t.note ? { note: t.note } : {}) }));
  return shuffle(rng, pool).slice(0, cfg.rounds);
}

/** [karakter yang ditekan, waktu permainan ms] */
export type KeyLog = [key: string, ms: number][];

export function validKeyLog(log: unknown, max = 5000): log is KeyLog {
  if (!Array.isArray(log) || log.length > max) return false;
  let last = 0;
  for (const e of log) {
    if (!Array.isArray(e) || e.length !== 2) return false;
    const [key, ms] = e;
    if (typeof key !== 'string' || key.length !== 1 || !Number.isFinite(ms) || ms < last) return false;
    last = ms;
  }
  return true;
}

export interface TypingState {
  prompt: number;
  pos: number;
  correct: number;
  wrong: number;
  /** Karakter yang seharusnya ditekan → jumlah salah */
  missed: Record<string, number>;
  firstMs: number;
  lastMs: number;
  done: boolean;
}

export const initialTypingState = (): TypingState => ({ prompt: 0, pos: 0, correct: 0, wrong: 0, missed: {}, firstMs: 0, lastMs: 0, done: false });

/** Huruf besar/kecil hanya dibedakan pada mode TEXT (latihan Shift). */
const sameKey = (expected: string, given: string, exact: boolean) => expected === given || (!exact && expected === given.toLowerCase());

/** Satu ketukan: huruf yang benar memajukan kursor, yang salah dicatat dan harus diulang. */
export function typingStep(prompts: TypingPrompt[], cfg: TypingConfig, s: TypingState, key: string, ms: number): TypingState {
  if (s.done) return s;
  const text = prompts[s.prompt].text;
  const expected = text[s.pos];
  const firstMs = s.correct + s.wrong === 0 ? ms : s.firstMs;
  if (!sameKey(expected, key, cfg.mode === 'TEXT')) {
    return { ...s, firstMs, lastMs: ms, wrong: s.wrong + 1, missed: { ...s.missed, [expected]: (s.missed[expected] ?? 0) + 1 } };
  }
  const endOfPrompt = s.pos + 1 >= text.length;
  return {
    ...s,
    firstMs,
    lastMs: ms,
    correct: s.correct + 1,
    prompt: endOfPrompt ? s.prompt + 1 : s.prompt,
    pos: endOfPrompt ? 0 : s.pos + 1,
    done: endOfPrompt && s.prompt + 1 >= prompts.length,
  };
}

export const typingAccuracy = (s: TypingState) => (s.correct + s.wrong ? s.correct / (s.correct + s.wrong) : 1);

/** Karakter benar per menit (KPM), dihitung sejak ketukan pertama. */
export function typingCpm(s: TypingState): number {
  const ms = s.lastMs - s.firstMs;
  return s.correct > 1 && ms > 0 ? Math.round(((s.correct - 1) * 60000) / ms) : 0;
}

export function typingResult(cfg: TypingConfig, s: TypingState): GameResult {
  const accuracy = typingAccuracy(s);
  const cpm = typingCpm(s);
  let stars = 0;
  if (s.done && accuracy >= 0.5) stars = 1;
  if (stars && accuracy >= 0.8 && cpm >= cfg.targetCpm[0]) stars = 2;
  if (stars && accuracy >= 0.92 && cpm >= cfg.targetCpm[1]) stars = 3;
  return { score: Math.round(cpm * accuracy), correct: s.correct, total: s.correct + s.wrong, stars };
}

/** Putar ulang log. Null bila belum tuntas, ada ketukan sesudah selesai, atau terlalu cepat untuk manusia. */
export function replayTyping(prompts: TypingPrompt[], cfg: TypingConfig, log: KeyLog): TypingState | null {
  let s = initialTypingState();
  if (!prompts.length) return null;
  for (const [key, ms] of log) {
    if (s.done) return null;
    s = typingStep(prompts, cfg, s, key, ms);
  }
  if (!s.done || s.lastMs - s.firstMs < (log.length - 1) * MIN_KEY_MS) return null;
  return s;
}

/** Rata-rata jarak antar-ketukan tercepat yang masih wajar (≈ 1.300 karakter/menit) */
export const MIN_KEY_MS = 45;

// ─── Hujan Kata ─────────────────────────────────────────────────────────────

export interface RainDrop {
  id: number;
  t: number;
  life: number;
  x: number;
  text: string;
  emoji?: string;
}

export interface RainSchedule {
  drops: RainDrop[];
  durationMs: number;
}

const RAIN_PACE: Record<TypingRainConfig['pace'], { interval: [number, number]; life: [number, number] }> = {
  slow: { interval: [6500, 5000], life: [15000, 12000] },
  normal: { interval: [4200, 3000], life: [12000, 9000] },
  fast: { interval: [2800, 1900], life: [9000, 6500] },
};
const RAIN_LANES = [0.18, 0.5, 0.82];

/** Kata yang terlihat bersamaan selalu berbeda huruf awal, sehingga ketukan pertama pasti menunjuk satu kata. */
export function buildRainSchedule(seed: number, cfg: TypingRainConfig, items: unknown): RainSchedule {
  const rng = rngFor(seed, 'typing-rain');
  const words: { text: string; emoji?: string }[] =
    cfg.source === 'KEYS'
      ? [...(cfg.keys ?? '')].map((k) => ({ text: k }))
      : ((items as VocabCard[]) ?? []).map((v) => ({ text: v.word.toLowerCase(), emoji: v.emoji }));
  const endMs = cfg.durationSec * 1000;
  const pace = RAIN_PACE[cfg.pace];
  const drops: RainDrop[] = [];
  let queue: typeof words = [];
  let lane = randInt(rng, 0, 2);
  let t = 1500;
  while (words.length) {
    const p = Math.min(1, t / endMs);
    const life = Math.round(pace.life[0] + (pace.life[1] - pace.life[0]) * p);
    if (t + life > endMs) break;
    const busy = new Set(drops.filter((d) => d.t + d.life >= t).map((d) => d.text[0]));
    let idx = queue.findIndex((w) => !busy.has(w.text[0]));
    if (idx < 0) {
      queue = [...queue, ...shuffle(rng, words)];
      idx = queue.findIndex((w) => !busy.has(w.text[0]));
    }
    if (idx < 0) {
      queue = queue.slice(0, words.length);
      t += 400;
      continue;
    }
    const [word] = queue.splice(idx, 1);
    lane = (lane + randInt(rng, 1, 2)) % 3;
    drops.push({ id: drops.length, t, life, x: RAIN_LANES[lane], ...word });
    const factor = Math.min(1.6, Math.max(0.4, word.text.length / 5));
    t += Math.round((pace.interval[0] + (pace.interval[1] - pace.interval[0]) * p) * factor);
  }
  return { drops, durationMs: endMs };
}

/** Tombol khusus di log: lepaskan kata yang sedang diketik. */
export const RELEASE_KEY = '\b';
/** Ketukan sisa sesaat setelah kata yang sedang diketik jatuh tidak dihitung salah. */
const LANDED_GRACE_MS = 500;

export interface RainState {
  score: number;
  combo: number;
  hearts: number;
  typed: number;
  wrong: number;
  cleared: Map<number, number>;
  leaked: Set<number>;
  target: { id: number; pos: number } | null;
  overAt: number | null;
  doneAt: number | null;
}

export function replayRain(schedule: RainSchedule, cfg: TypingRainConfig, log: KeyLog, until = Infinity): RainState {
  const s: RainState = { score: 0, combo: 0, hearts: cfg.hearts, typed: 0, wrong: 0, cleared: new Map(), leaked: new Set(), target: null, overAt: null, doneAt: null };
  const { drops } = schedule;
  const landings = [...drops].sort((a, b) => a.t + a.life - (b.t + b.life) || a.id - b.id);
  let li = 0;
  let ki = 0;
  let last = 0;
  let ignoreUntil = -1;
  while (s.overAt === null && s.cleared.size + s.leaked.size < drops.length) {
    const landAt = li < landings.length ? landings[li].t + landings[li].life : Infinity;
    const keyAt = ki < log.length ? log[ki][1] : Infinity;
    if (Math.min(landAt, keyAt) > until || (landAt === Infinity && keyAt === Infinity)) break;
    if (landAt <= keyAt) {
      const d = landings[li++];
      if (s.cleared.has(d.id)) continue;
      s.leaked.add(d.id);
      s.hearts--;
      s.combo = 0;
      last = landAt;
      if (s.target?.id === d.id) {
        s.target = null;
        ignoreUntil = landAt + LANDED_GRACE_MS;
      }
      if (s.hearts <= 0) s.overAt = landAt;
      continue;
    }
    const [raw, ms] = log[ki++];
    if (raw === RELEASE_KEY) {
      s.target = null;
      continue;
    }
    if (ms < ignoreUntil) continue;
    const key = raw.toLowerCase();
    if (!s.target) {
      const d = drops.find((x) => x.t <= ms && ms < x.t + x.life && !s.cleared.has(x.id) && x.text[0] === key);
      if (d) s.target = { id: d.id, pos: 0 };
    }
    const text = s.target ? drops[s.target.id].text : '';
    if (!s.target || text[s.target.pos] !== key) {
      s.wrong++;
      s.combo = 0;
      continue;
    }
    s.typed++;
    s.target = { id: s.target.id, pos: s.target.pos + 1 };
    if (s.target.pos >= text.length) {
      s.cleared.set(s.target.id, ms);
      s.combo++;
      s.score += (5 + text.length * 5) * comboMultiplier(s.combo);
      s.target = null;
      last = ms;
    }
  }
  if (s.overAt === null && s.cleared.size + s.leaked.size === drops.length) s.doneAt = last;
  return s;
}

export const rainEnd = (schedule: RainSchedule, s: RainState) => s.overAt ?? s.doneAt ?? schedule.durationMs;

export function rainResult(schedule: RainSchedule, s: RainState): GameResult {
  const total = schedule.drops.length;
  const ratio = total ? s.cleared.size / total : 0;
  const accuracy = s.typed + s.wrong ? s.typed / (s.typed + s.wrong) : 0;
  let stars = ratio >= 0.9 && accuracy >= 0.85 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.35 ? 1 : 0;
  // Menekan tombol asal tidak menguntungkan
  if (accuracy < 0.5 || s.overAt !== null) stars = Math.min(1, stars);
  return { score: s.score, correct: s.cleared.size, total, stars };
}
