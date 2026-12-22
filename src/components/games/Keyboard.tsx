'use client';

import React, { memo, useEffect, useState } from 'react';
import { ArrowBigUp, Delete } from 'lucide-react';
import { DIGIT_ROW, FINGER_LABEL, keyInfo, LETTER_ROWS, shiftKey, type Finger } from '@/lib/games/typing';
import { cn } from '@/lib/utils';

const FINGER_COLOR: Record<Finger, string> = {
  L5: 'bg-rose-100 border-rose-200',
  L4: 'bg-amber-100 border-amber-200',
  L3: 'bg-lime-100 border-lime-200',
  L2: 'bg-sky-100 border-sky-200',
  R2: 'bg-violet-100 border-violet-200',
  R3: 'bg-lime-100 border-lime-200',
  R4: 'bg-amber-100 border-amber-200',
  R5: 'bg-rose-100 border-rose-200',
  T: 'bg-slate-100 border-slate-200',
};

/** Papan ketik fisik (laptop/PC atau keyboard Bluetooth). Pintasan browser (Ctrl/Alt/Cmd) tidak diganggu. */
export function usePhysicalKeys(enabled: boolean, onKey: (ch: string) => void, onBackspace?: () => void): { capsLock: boolean } {
  const [capsLock, setCapsLock] = useState(false);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      setCapsLock(e.getModifierState?.('CapsLock') ?? false);
      if (!enabled || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace?.();
        return;
      }
      if (e.key.length !== 1) return;
      // Cegah spasi menggulir halaman dan / atau ' membuka pencarian cepat
      e.preventDefault();
      if (!e.repeat) onKey(e.key);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  });
  return { capsLock };
}

/**
 * Papan ketik di layar: penunjuk tombol & jari untuk pengguna keyboard fisik, sekaligus bisa diketuk di ponsel/tablet.
 */
export const Keyboard = memo(function Keyboard({
  next = null,
  showFinger = false,
  digits = false,
  symbols = false,
  onKey,
  onBackspace,
}: {
  /** Karakter berikutnya yang disorot */
  next?: string | null;
  showFinger?: boolean;
  digits?: boolean;
  /** Tombol tanda baca, spasi, dan Shift */
  symbols?: boolean;
  onKey: (ch: string) => void;
  onBackspace?: () => void;
}) {
  const [shift, setShift] = useState(false);
  const info = next ? keyInfo(next) : null;
  const leftHand = info?.finger.startsWith('L');

  const press = (key: string) => {
    onKey(shift ? shiftKey(key) : key);
    setShift(false);
  };

  const keyButton = (k: string) => {
    const active = info?.key === k;
    const finger = keyInfo(k)!.finger;
    return (
      <button
        key={k}
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => {
          e.preventDefault();
          press(k);
        }}
        aria-label={k}
        className={cn(
          'relative flex-1 max-w-12 min-w-0 h-11 sm:h-12 rounded-lg border-b-4 border text-base sm:text-lg font-bold text-slate-700 active:translate-y-0.5',
          FINGER_COLOR[finger],
          active && 'bg-indigo-600 border-indigo-800 text-white ring-4 ring-indigo-200 z-10'
        )}
      >
        {shift || (active && info?.shift) ? shiftKey(k) : k}
        {(k === 'f' || k === 'j') && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-0.5 rounded bg-current opacity-60" aria-hidden />}
      </button>
    );
  };

  const shiftButton = (side: 'kiri' | 'kanan') => {
    // Shift ditekan dengan tangan yang berlawanan dari hurufnya
    const active = info?.shift && !shift && (side === 'kanan') === leftHand;
    return (
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => {
          e.preventDefault();
          setShift((v) => !v);
        }}
        aria-label={`Shift ${side}`}
        aria-pressed={shift}
        className={cn(
          'shrink-0 w-10 sm:w-14 h-11 sm:h-12 rounded-lg border border-b-4 bg-white border-slate-300 flex items-center justify-center text-slate-600',
          shift && 'bg-slate-700 border-slate-900 text-white',
          active && 'bg-indigo-600 border-indigo-800 text-white ring-4 ring-indigo-200'
        )}
      >
        <ArrowBigUp className="w-5 h-5" />
      </button>
    );
  };

  const rows = LETTER_ROWS.map((r) => (symbols ? r : r.replace(/[^a-z]/g, '')));

  return (
    <div className="space-y-1.5 select-none touch-manipulation" role="group" aria-label="Papan ketik">
      {showFinger && (
        <p className="text-center text-xs sm:text-sm font-semibold text-slate-600 min-h-5">
          {info && (
            <>
              👆 Pakai <b className="text-indigo-700">{FINGER_LABEL[info.finger]}</b>
              {info.shift && <> sambil menahan <b className="text-indigo-700">Shift {leftHand ? 'kanan' : 'kiri'}</b></>}
            </>
          )}
        </p>
      )}
      {digits && <div className="flex justify-center gap-1">{[...(symbols ? DIGIT_ROW : DIGIT_ROW.replace('-', ''))].map(keyButton)}</div>}
      <div className="flex justify-center gap-1">{[...rows[0]].map(keyButton)}</div>
      <div className="flex justify-center gap-1 px-2">{[...rows[1]].map(keyButton)}</div>
      <div className="flex justify-center gap-1">
        {symbols && shiftButton('kiri')}
        {[...rows[2]].map(keyButton)}
        {symbols && shiftButton('kanan')}
        {onBackspace && (
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              onBackspace();
            }}
            aria-label="Backspace: lepaskan kata"
            className="shrink-0 w-12 h-11 sm:h-12 rounded-lg border border-b-4 bg-white border-slate-300 flex items-center justify-center text-slate-600"
          >
            <Delete className="w-5 h-5" />
          </button>
        )}
      </div>
      {symbols && (
        <div className="flex justify-center">
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              onKey(' ');
            }}
            className={cn(
              'w-3/5 h-10 rounded-lg border border-b-4 text-xs font-bold text-slate-500',
              FINGER_COLOR.T,
              info?.key === ' ' && 'bg-indigo-600 border-indigo-800 text-white ring-4 ring-indigo-200'
            )}
          >
            spasi
          </button>
        </div>
      )}
    </div>
  );
});
