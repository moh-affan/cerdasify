'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildRainSchedule, RELEASE_KEY, rainEnd, rainResult, replayRain, type KeyLog } from '@/lib/games/typing';
import type { TypingRainConfig } from '@/lib/games/types';
import { buzz, playSfx } from '@/lib/games/sfx';
import { cn } from '@/lib/utils';
import { ComboChip, Hearts, HudChip, ReviewList, TimeChip, useEndOnce, useGameTime } from './arcade-ui';
import { Keyboard, usePhysicalKeys } from './Keyboard';
import type { EngineProps } from './engine';

/** Garis tanah (persen tinggi arena) */
const GROUND = 90;

export default function TypingRain({ set, seed, paused, onFinish }: EngineProps) {
  const cfg = set.config as TypingRainConfig;
  const schedule = useMemo(() => buildRainSchedule(seed, cfg, set.items), [seed, cfg, set.items]);
  const [log, setLog] = useState<KeyLog>([]);
  const { now, read } = useGameTime(paused);
  const state = useMemo(() => replayRain(schedule, cfg, log, now), [schedule, cfg, log, now]);
  const ended = now >= rainEnd(schedule, state);

  useEndOnce(
    ended,
    useCallback(() => {
      const final = replayRain(schedule, cfg, log);
      onFinish({
        log,
        local: rainResult(schedule, final),
        summary: <ReviewList title="Kata yang terlewat:" rows={schedule.drops.filter((d) => final.leaked.has(d.id)).map((d) => ({ q: d.text, a: d.emoji ?? '' }))} />,
      });
    }, [cfg, log, onFinish, schedule])
  );

  const heard = useRef({ typed: 0, wrong: 0, cleared: 0, leaked: 0 });
  useEffect(() => {
    const prev = heard.current;
    const next = { typed: state.typed, wrong: state.wrong, cleared: state.cleared.size, leaked: state.leaked.size };
    heard.current = next;
    if (next.leaked > prev.leaked || next.wrong > prev.wrong) {
      playSfx('wrong');
      if (next.leaked > prev.leaked) buzz();
    } else if (next.cleared > prev.cleared) playSfx('correct');
    else if (next.typed > prev.typed) playSfx('tap');
  }, [state]);

  const ready = !paused && !ended;
  const onKey = useCallback((ch: string) => ready && setLog((prev) => [...prev, [ch, read()]]), [read, ready]);
  const onBackspace = useCallback(() => onKey(RELEASE_KEY), [onKey]);
  usePhysicalKeys(ready, onKey, onBackspace);

  const target = state.target ? schedule.drops[state.target.id] : null;

  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <TimeChip ms={schedule.durationMs - now} />
        <Hearts hearts={state.hearts} max={cfg.hearts} />
        <ComboChip combo={state.combo} />
        <HudChip className="bg-emerald-50 border-emerald-200 text-emerald-700">⭐ {state.score}</HudChip>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border-2 border-sky-200 bg-gradient-to-b from-slate-300 via-sky-100 to-lime-100 h-[44dvh] min-h-[260px] max-h-[480px] select-none"
        role="application"
        aria-label="Kata berjatuhan: ketik sebelum menyentuh tanah"
      >
        <div className="absolute inset-x-0 bottom-0 bg-lime-300/70 border-t-2 border-lime-400" style={{ height: `${100 - GROUND}%` }} aria-hidden />
        {now < 1500 && <p className="absolute inset-x-0 top-1/3 text-center text-lg font-extrabold text-sky-800">Siap-siap… 🌧️</p>}
        {schedule.drops.map((d) => {
          const clearedAt = state.cleared.get(d.id);
          if (now < d.t || state.leaked.has(d.id) || (clearedAt !== undefined && now - clearedAt > 350)) return null;
          const p = Math.min(1, ((clearedAt ?? now) - d.t) / d.life);
          const isTarget = target?.id === d.id;
          const typed = clearedAt !== undefined ? d.text.length : isTarget ? state.target!.pos : 0;
          return (
            <div
              key={d.id}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-full flex flex-col items-center rounded-2xl border-2 bg-white/95 px-2.5 py-1 shadow',
                clearedAt !== undefined ? 'border-emerald-400 bg-emerald-100 opacity-60 scale-110' : isTarget ? 'border-indigo-500 z-10' : p > 0.7 ? 'border-rose-400' : 'border-slate-200'
              )}
              style={{ left: `${d.x * 100}%`, top: `${p * GROUND}%` }}
            >
              {d.emoji && <span className="text-2xl leading-tight">{d.emoji}</span>}
              <span className={cn('font-mono font-extrabold whitespace-nowrap', d.text.length === 1 ? 'text-3xl px-1' : 'text-base sm:text-xl')}>
                <span className="text-emerald-600">{d.text.slice(0, typed)}</span>
                {d.text.slice(typed)}
              </span>
            </div>
          );
        })}
      </div>

      <Keyboard
        next={target && state.target ? target.text[state.target.pos] : null}
        digits={/[0-9]/.test(cfg.keys ?? '')}
        symbols={/[^a-z0-9]/.test(cfg.keys ?? '')}
        onKey={onKey}
        onBackspace={cfg.source === 'WORDS' ? onBackspace : undefined}
      />
    </div>
  );
}
