// Jago Mouse: latihan klik, klik dua kali, klik kanan, dan seret & lepas.
// Tugas (jenis & posisi) deterministik dari seed. Log = aksi mouse dengan koordinat relatif arena (0–1);
// server memeriksa sendiri apakah setiap aksi mengenai sasaran.

import { pick, randInt, rngFor, shuffle } from './rng';
import type { GameResult, MouseConfig, MouseTaskKind } from './types';

export interface MouseTask {
  kind: MouseTaskKind;
  prompt: string;
  emoji: string;
  x: number;
  y: number;
  /** Tujuan seret (hanya DRAG) */
  to?: { emoji: string; x: number; y: number };
}

/** Lebar : tinggi arena. Jari-jari sasaran dinyatakan sebagai bagian dari lebar arena. */
export const ARENA_ASPECT = 4 / 3;
export const MOUSE_RADIUS: Record<MouseConfig['size'], number> = { big: 0.12, medium: 0.09, small: 0.06 };
export const DROP_RADIUS = 0.13;

const CLICK_ITEMS: [emoji: string, prompt: string][] = [
  ['🎈', 'Klik balonnya'],
  ['⭐', 'Klik bintangnya'],
  ['🐞', 'Klik kepiknya'],
  ['🔔', 'Klik loncengnya'],
  ['🦋', 'Klik kupu-kupunya'],
];
const DOUBLE_ITEMS: [emoji: string, prompt: string][] = [
  ['📁', 'Klik DUA KALI untuk membuka folder'],
  ['🎁', 'Klik DUA KALI untuk membuka kado'],
  ['🎮', 'Klik DUA KALI untuk membuka permainan'],
];
const RIGHT_ITEMS: [emoji: string, prompt: string][] = [
  ['📄', 'Klik KANAN berkasnya'],
  ['🖼️', 'Klik KANAN gambarnya'],
  ['🎵', 'Klik KANAN lagunya'],
];
const DRAG_ITEMS: [emoji: string, target: string, prompt: string][] = [
  ['📄', '🗑️', 'Seret kertas ke tempat sampah'],
  ['🍎', '🧺', 'Seret apel ke keranjang'],
  ['✉️', '📮', 'Seret surat ke kotak pos'],
  ['🧸', '📦', 'Seret boneka ke dalam kotak'],
  ['⚽', '🥅', 'Seret bola ke gawang'],
];

export function mouseDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, (ay - by) / ARENA_ASPECT);
}

export function buildMouseTasks(seed: number, cfg: MouseConfig): MouseTask[] {
  const rng = rngFor(seed, 'mouse');
  const kinds: MouseTaskKind[] = [];
  while (kinds.length < cfg.rounds) kinds.push(...shuffle(rng, cfg.tasks));
  let prev = { x: 0.5, y: 0.5 };
  // Posisi cukup jauh dari titik acuan agar kursor benar-benar harus digerakkan
  const place = (from: { x: number; y: number }, min: number) => {
    let best = { x: 0.5, y: 0.5 };
    let bestD = -1;
    for (let i = 0; i < 40; i++) {
      const p = { x: randInt(rng, 15, 85) / 100, y: randInt(rng, 20, 80) / 100 };
      const d = mouseDistance(p.x, p.y, from.x, from.y);
      if (d >= min) return p;
      if (d > bestD) [best, bestD] = [p, d];
    }
    return best;
  };
  return kinds.slice(0, cfg.rounds).map((kind) => {
    const at = place(prev, 0.25);
    prev = at;
    if (kind === 'DRAG') {
      const [emoji, target, prompt] = pick(rng, DRAG_ITEMS);
      const to = place(at, 0.35);
      prev = to;
      return { kind, prompt, emoji, ...at, to: { emoji: target, ...to } };
    }
    const [emoji, prompt] = pick(rng, kind === 'CLICK' ? CLICK_ITEMS : kind === 'DOUBLE' ? DOUBLE_ITEMS : RIGHT_ITEMS);
    return { kind, prompt, emoji, ...at };
  });
}

/** C = klik, D = klik dua kali, R = klik kanan, G = seret dari (x, y) ke (x2, y2) */
export type MouseAct = ['C' | 'D' | 'R', number, number, number] | ['G', number, number, number, number, number];

const ACT_KIND: Record<MouseAct[0], MouseTaskKind> = { C: 'CLICK', D: 'DOUBLE', R: 'RIGHT', G: 'DRAG' };

export function validMouseLog(log: unknown): log is MouseAct[] {
  if (!Array.isArray(log) || log.length > 1000) return false;
  let last = 0;
  for (const e of log) {
    if (!Array.isArray(e) || !(e[0] === 'G' ? e.length === 6 : ['C', 'D', 'R'].includes(e[0]) && e.length === 4)) return false;
    const [ms, ...coords] = e.slice(1) as unknown[];
    if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < last) return false;
    if (!coords.every((c) => typeof c === 'number' && c >= -1 && c <= 2)) return false;
    last = ms;
  }
  return true;
}

export const hitsObject = (task: MouseTask, cfg: MouseConfig, x: number, y: number) =>
  mouseDistance(x, y, task.x, task.y) <= MOUSE_RADIUS[cfg.size];

export function actSucceeds(task: MouseTask, cfg: MouseConfig, act: MouseAct): boolean {
  if (ACT_KIND[act[0]] !== task.kind || !hitsObject(task, cfg, act[2], act[3])) return false;
  if (act[0] !== 'G') return true;
  return !!task.to && mouseDistance(act[4], act[5], task.to.x, task.to.y) <= DROP_RADIUS;
}

export interface MouseState {
  done: number;
  misses: number;
  lastMs: number;
}

export const mouseStep = (tasks: MouseTask[], cfg: MouseConfig, s: MouseState, act: MouseAct): MouseState =>
  actSucceeds(tasks[s.done], cfg, act) ? { ...s, done: s.done + 1, lastMs: act[1] } : { ...s, misses: s.misses + 1, lastMs: act[1] };

/** Null bila belum tuntas, ada aksi sesudah selesai, atau terlalu cepat untuk manusia. */
export function replayMouse(tasks: MouseTask[], cfg: MouseConfig, log: MouseAct[]): MouseState | null {
  let s: MouseState = { done: 0, misses: 0, lastMs: 0 };
  for (const act of log) {
    if (s.done >= tasks.length) return null;
    s = mouseStep(tasks, cfg, s, act);
  }
  return s.done === tasks.length && s.lastMs >= tasks.length * 150 ? s : null;
}

export function mouseResult(tasks: MouseTask[], cfg: MouseConfig, s: MouseState): GameResult {
  const total = s.done + s.misses;
  const accuracy = total ? s.done / total : 0;
  const avgSec = s.lastMs / 1000 / Math.max(1, tasks.length);
  const stars = accuracy >= 0.85 && avgSec <= cfg.avgSec[1] ? 3 : accuracy >= 0.6 && avgSec <= cfg.avgSec[0] ? 2 : 1;
  // Tuntas selalu bernilai; bonus untuk gerakan yang tepat dan cepat
  const speed = Math.min(1, cfg.avgSec[1] / Math.max(0.1, avgSec));
  return { score: Math.round(tasks.length * 10 * accuracy * (0.5 + 0.5 * speed)), correct: s.done, total, stars };
}
