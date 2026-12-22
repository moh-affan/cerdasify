'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Gauge, Target } from 'lucide-react';
import {
  buildTypingPrompts,
  initialTypingState,
  typingAccuracy,
  typingCpm,
  typingResult,
  typingStep,
  type KeyLog,
  type TypingState,
} from '@/lib/games/typing';
import type { TypingConfig } from '@/lib/games/types';
import { buzz, playSfx } from '@/lib/games/sfx';
import { speak } from '@/lib/games/speech';
import { cn } from '@/lib/utils';
import { HudChip, useActiveClock } from './arcade-ui';
import { Keyboard, usePhysicalKeys } from './Keyboard';
import type { EngineProps } from './engine';

const keyName = (k: string) => (k === ' ' ? 'spasi' : k);

function Summary({ state }: { state: TypingState }) {
  const cpm = typingCpm(state);
  const hard = Object.entries(state.missed)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-sm">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Huruf/menit', cpm],
          ['Kata/menit', Math.round(cpm / 5)],
          ['Ketepatan', `${Math.round(typingAccuracy(state) * 100)}%`],
        ].map(([label, value]) => (
          <div key={label} className="bg-slate-50 rounded-xl p-2">
            <div className="text-[11px] font-semibold text-slate-500">{label}</div>
            <div className="text-xl font-extrabold">{value}</div>
          </div>
        ))}
      </div>
      {hard.length > 0 && (
        <div>
          <h3 className="font-bold text-slate-700 mb-1.5">Tombol yang perlu dilatih:</h3>
          <div className="flex flex-wrap gap-2">
            {hard.map(([k, n]) => (
              <span key={k} className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1 font-bold text-rose-700">
                {keyName(k)} <span className="text-xs font-semibold text-rose-400">{n}×</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Typing({ set, seed, paused, kids, onFinish }: EngineProps) {
  const cfg = set.config as TypingConfig;
  const prompts = useMemo(() => buildTypingPrompts(seed, cfg, set.items), [seed, cfg, set.items]);
  const [state, setState] = useState(initialTypingState);
  const [wrong, setWrong] = useState<string | null>(null);
  const current = useRef(state);
  const log = useRef<KeyLog>([]);
  const read = useActiveClock(paused);

  const symbols = useMemo(() => prompts.some((p) => /[^a-z0-9]/.test(p.text)), [prompts]);
  const digits = useMemo(() => prompts.some((p) => /[0-9!()-]/.test(p.text)), [prompts]);

  const onKey = useCallback(
    (ch: string) => {
      const prev = current.current;
      if (paused || prev.done) return;
      const ms = read();
      log.current.push([ch, ms]);
      const next = typingStep(prompts, cfg, prev, ch, ms);
      current.current = next;
      setState(next);
      if (next.wrong > prev.wrong) {
        setWrong(ch);
        playSfx('wrong');
        buzz();
        return;
      }
      setWrong(null);
      if (next.prompt > prev.prompt) {
        playSfx('correct');
        if (cfg.speak) speak(prompts[prev.prompt].text, cfg.lang === 'en' ? 'en-US' : 'id-ID');
      } else playSfx('tap');
      if (next.done) onFinish({ log: log.current, local: typingResult(cfg, next), summary: <Summary state={next} /> });
    },
    [cfg, onFinish, paused, prompts, read]
  );
  const { capsLock } = usePhysicalKeys(!paused, onKey);

  const index = Math.min(state.prompt, prompts.length - 1);
  const prompt = prompts[index];
  const pos = state.done ? prompt.text.length : state.pos;
  // Kata dibungkus utuh agar kalimat panjang tidak terpotong di tengah kata
  const chunks = prompt.text.split(/(?<= )/);
  const starts = chunks.map((_, i) => chunks.slice(0, i).reduce((n, c) => n + c.length, 0));

  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <HudChip>
          {index + 1}/{prompts.length}
        </HudChip>
        <HudChip>
          <Gauge className="w-4 h-4 text-indigo-500" /> {typingCpm(state)} huruf/mnt
        </HudChip>
        <HudChip className="bg-emerald-50 border-emerald-200 text-emerald-700">
          <Target className="w-4 h-4" /> {Math.round(typingAccuracy(state) * 100)}%
        </HudChip>
      </div>
      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full bg-indigo-500 transition-[width]" style={{ width: `${(state.prompt / prompts.length) * 100}%` }} />
      </div>

      <div
        className={cn(
          'flex-1 min-h-36 rounded-3xl border-2 bg-white flex flex-col items-center justify-center gap-2 p-4 text-center',
          wrong ? 'border-rose-300 bg-rose-50' : 'border-slate-200'
        )}
      >
        {prompt.emoji && <div className={kids ? 'text-6xl' : 'text-5xl'}>{prompt.emoji}</div>}
        <p
          className={cn(
            'font-mono font-bold leading-relaxed',
            cfg.mode === 'TEXT' ? 'text-xl sm:text-2xl' : cfg.mode === 'KEYS' ? 'text-5xl sm:text-6xl tracking-widest' : 'text-4xl sm:text-5xl tracking-wide'
          )}
          aria-label={prompt.text}
        >
          {chunks.map((chunk, ci) => (
            <span key={ci} className="inline-block whitespace-pre">
              {[...chunk].map((ch, i) => {
                const at = starts[ci] + i;
                return (
                  <span
                    key={at}
                    aria-hidden
                    className={cn(
                      'rounded-sm',
                      at < pos && 'text-emerald-600',
                      at > pos && 'text-slate-400',
                      at === pos && (wrong ? 'bg-rose-500 text-white' : 'bg-indigo-600 text-white')
                    )}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
        {prompt.note && <p className="text-sm font-semibold text-slate-500">{prompt.note}</p>}
        <p className="text-xs font-bold text-rose-600 min-h-4" aria-live="polite">
          {wrong && !state.done && `Kamu menekan "${keyName(wrong)}". Cari tombol "${keyName(prompt.text[pos])}", ya!`}
        </p>
        {capsLock && cfg.mode === 'TEXT' && (
          <p className="text-xs font-bold text-amber-800 bg-amber-100 rounded-lg px-2 py-1">⇪ Caps Lock menyala. Tekan sekali untuk mematikannya.</p>
        )}
      </div>

      <Keyboard next={state.done ? null : prompt.text[pos]} showFinger={cfg.showFinger} digits={digits} symbols={symbols} onKey={onKey} />
    </div>
  );
}
