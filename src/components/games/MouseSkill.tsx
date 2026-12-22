'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MousePointer2 } from 'lucide-react';
import {
  ARENA_ASPECT,
  buildMouseTasks,
  DROP_RADIUS,
  hitsObject,
  mouseDistance,
  mouseResult,
  mouseStep,
  MOUSE_RADIUS,
  type MouseAct,
  type MouseState,
} from '@/lib/games/mouse';
import type { MouseConfig, MouseTaskKind } from '@/lib/games/types';
import { buzz, playSfx } from '@/lib/games/sfx';
import { cn } from '@/lib/utils';
import { HudChip, useActiveClock } from './arcade-ui';
import type { EngineProps } from './engine';

/** Jeda maksimal dua klik; lebih longgar daripada sistem operasi agar ramah anak */
const DOUBLE_MS = 700;
const LONG_PRESS_MS = 600;
/** Klik sisa sesaat setelah tugas selesai (mis. terlanjur klik dua kali) diabaikan */
const SETTLE_MS = 300;
/** Gerak minimal (bagian lebar arena) agar dianggap menyeret */
const DRAG_MIN = 0.03;

const MISS_HINT: Record<MouseTaskKind, string> = {
  CLICK: 'Arahkan ke gambarnya, lalu tekan tombol kiri sekali.',
  DOUBLE: 'Tekan tombol kiri dua kali dengan cepat, tepat di gambarnya.',
  RIGHT: 'Tekan tombol KANAN mouse (atau tekan lama di layar sentuh).',
  DRAG: 'Tekan gambarnya, tahan, geser ke tujuan, baru lepaskan.',
};
const PRAISE = ['Mantap!', 'Tepat!', 'Keren!', 'Hebat!'];

interface Press {
  x: number;
  y: number;
  touch: boolean;
  onObject: boolean;
}

export default function MouseSkill({ set, seed, paused, kids, onFinish }: EngineProps) {
  const cfg = set.config as MouseConfig;
  const tasks = useMemo(() => buildMouseTasks(seed, cfg), [seed, cfg]);
  const [state, setState] = useState<MouseState>({ done: 0, misses: 0, lastMs: 0 });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const read = useActiveClock(paused);

  const arena = useRef<HTMLDivElement>(null);
  const current = useRef(state);
  const log = useRef<MouseAct[]>([]);
  const press = useRef<Press | null>(null);
  const longPress = useRef<number | undefined>(undefined);
  const firstClick = useRef(-Infinity);
  const settledAt = useRef(-Infinity);

  useEffect(() => () => window.clearTimeout(longPress.current), []);

  const point = (e: { clientX: number; clientY: number }) => {
    const r = arena.current!.getBoundingClientRect();
    const round = (v: number) => Math.round(Math.min(2, Math.max(-1, v)) * 1000) / 1000;
    return { x: round((e.clientX - r.left) / r.width), y: round((e.clientY - r.top) / r.height) };
  };

  const act = (a: MouseAct) => {
    const prev = current.current;
    if (paused || prev.done >= tasks.length || a[1] - settledAt.current < SETTLE_MS) return;
    log.current.push(a);
    const next = mouseStep(tasks, cfg, prev, a);
    current.current = next;
    firstClick.current = -Infinity;
    setState(next);
    if (next.done > prev.done) {
      settledAt.current = a[1];
      setFeedback({ ok: true, text: PRAISE[next.done % PRAISE.length] });
      playSfx('correct');
      if (next.done === tasks.length) onFinish({ log: log.current, local: mouseResult(tasks, cfg, next) });
    } else {
      setFeedback({ ok: false, text: MISS_HINT[tasks[prev.done].kind] });
      playSfx('wrong');
      buzz();
    }
  };

  const clearPress = () => {
    window.clearTimeout(longPress.current);
    press.current = null;
    setDrag(null);
  };

  const rightClick = (x: number, y: number) => {
    clearPress();
    act(['R', read(), x, y]);
  };

  const task = tasks[Math.min(state.done, tasks.length - 1)];

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || e.ctrlKey || !e.isPrimary) return;
    const p = point(e);
    press.current = { ...p, touch: e.pointerType !== 'mouse', onObject: hitsObject(task, cfg, p.x, p.y) };
    arena.current?.setPointerCapture(e.pointerId);
    if (press.current.touch && task.kind !== 'DRAG') {
      longPress.current = window.setTimeout(() => {
        if (press.current) rightClick(p.x, p.y);
      }, LONG_PRESS_MS);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const start = press.current;
    if (!start) return;
    const p = point(e);
    if (mouseDistance(p.x, p.y, start.x, start.y) > DRAG_MIN) window.clearTimeout(longPress.current);
    if (task.kind === 'DRAG' && start.onObject) setDrag(p);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const start = press.current;
    clearPress();
    if (!start) return;
    const p = point(e);
    const ms = read();
    if (task.kind === 'DRAG' && start.onObject) {
      if (mouseDistance(p.x, p.y, start.x, start.y) > DRAG_MIN) act(['G', ms, start.x, start.y, p.x, p.y]);
      else setFeedback({ ok: false, text: MISS_HINT.DRAG });
      return;
    }
    if (task.kind === 'DOUBLE' && hitsObject(task, cfg, p.x, p.y)) {
      // Klik pertama belum dinilai: tunggu klik kedua
      if (ms - settledAt.current < SETTLE_MS) return;
      if (ms - firstClick.current <= DOUBLE_MS) act(['D', ms, p.x, p.y]);
      else {
        firstClick.current = ms;
        playSfx('tap');
        setFeedback({ ok: false, text: 'Sekali lagi, lebih cepat: klik-klik!' });
      }
      return;
    }
    act(['C', ms, p.x, p.y]);
  };

  // Lingkaran sasaran digambar sama persis dengan area yang dinilai server
  const circle = (x: number, y: number, r: number) => ({ left: `${x * 100}%`, top: `${y * 100}%`, width: `${r * 200}%` });
  const radius = MOUSE_RADIUS[cfg.size];
  const at = drag ?? task;

  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <HudChip>
          <MousePointer2 className="w-4 h-4 text-indigo-500" /> {Math.min(state.done + 1, tasks.length)}/{tasks.length}
        </HudChip>
        <HudChip className="bg-emerald-50 border-emerald-200 text-emerald-700">✓ {state.done}</HudChip>
        <HudChip className="bg-rose-50 border-rose-200 text-rose-600">Meleset {state.misses}</HudChip>
      </div>
      <div className="rounded-2xl bg-indigo-600 text-white text-center px-3 py-2.5" aria-live="polite">
        <span className={cn('font-extrabold', kids ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl')}>{task.prompt}</span>
      </div>
      <div
        ref={arena}
        className="relative w-full overflow-hidden rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-sky-100 via-white to-indigo-100 select-none touch-none cursor-pointer [-webkit-touch-callout:none]"
        style={{ aspectRatio: ARENA_ASPECT }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={clearPress}
        onContextMenu={(e) => {
          e.preventDefault();
          // Layar sentuh memakai penghitung tekan lama sendiri agar tidak tercatat dua kali
          if ((e.nativeEvent as PointerEvent).pointerType === 'touch' || press.current?.touch) return;
          const p = point(e);
          rightClick(p.x, p.y);
        }}
        role="application"
        aria-label={task.prompt}
      >
        {task.to && (
          <div
            className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-dashed border-emerald-400 bg-emerald-50 flex items-center justify-center text-4xl sm:text-6xl"
            style={circle(task.to.x, task.to.y, DROP_RADIUS)}
            aria-hidden
          >
            {task.to.emoji}
          </div>
        )}
        <div
          data-target={task.kind}
          className={cn(
            'absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-4 border-indigo-300 shadow-lg flex items-center justify-center',
            cfg.size === 'small' ? 'text-xl sm:text-4xl' : cfg.size === 'medium' ? 'text-3xl sm:text-6xl' : 'text-4xl sm:text-7xl',
            drag && 'opacity-90 border-indigo-500 z-10'
          )}
          style={circle(at.x, at.y, radius)}
          aria-hidden
        >
          {task.emoji}
        </div>
      </div>
      <p className={cn('text-center text-sm font-bold min-h-10', feedback?.ok ? 'text-emerald-700' : 'text-amber-700')} aria-live="polite">
        {feedback?.text}
      </p>
    </div>
  );
}
