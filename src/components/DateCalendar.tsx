'use client';

import { useState, type CSSProperties } from 'react';

import { daysBetween, isBusy, monthCells, monthOf, shiftMonth } from '@/lib/dates';
import { formatDate, formatMonth } from '@/lib/format';
import type { BusySpan } from '@/lib/types';

type Props = {
  month: string;
  onMonth: (month: string) => void;
  /** Hari pertama yang boleh dipilih (hari ini menurut zona waktu toko). */
  min: string;
  /** Batas jendela jadwal yang diberikan server (tidak termasuk). */
  maxExclusive: string;
  busy: BusySpan[];
  start: string | null;
  last: string | null;
  onPick: (day: string) => void;
};

/**
 * Kalender sewa. Hari terisi ditandai arsiran + coretan + label pembaca layar,
 * jadi tidak hanya mengandalkan warna. Hari kosong sengaja tidak diberi warna "tersedia".
 */
export function DateCalendar({ month, onMonth, min, maxExclusive, busy, start, last, onPick }: Props) {
  // Arah geser saat ganti bulan; kosong pada tampilan pertama.
  const [slide, setSlide] = useState('');
  const turn = (delta: number) => {
    setSlide(delta > 0 ? ' slide-next' : ' slide-prev');
    onMonth(shiftMonth(month, delta));
  };
  return (
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" className="icon-btn" aria-label="Bulan sebelumnya"
          disabled={month <= monthOf(min)} onClick={() => turn(-1)}>
          ‹
        </button>
        <p aria-live="polite">{formatMonth(month)}</p>
        <button type="button" className="icon-btn" aria-label="Bulan berikutnya"
          disabled={`${shiftMonth(month, 1)}-01` >= maxExclusive} onClick={() => turn(1)}>
          ›
        </button>
      </div>
      <div key={month} className={`calendar-grid${slide}`}>
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
          <span key={d} className="dow" aria-hidden="true">{d}</span>
        ))}
        {monthCells(month).map((day, i) => {
          if (!day) return <span key={`x${i}`} />;
          const outside = day < min || day >= maxExclusive;
          const taken = !outside && isBusy(day, busy);
          const selected = Boolean(start && day >= start && day <= (last ?? start));
          return (
            <button key={day} type="button" disabled={outside} aria-pressed={selected} data-burst
              style={selected ? ({ '--i': Math.min(daysBetween(start!, day), 14) } as CSSProperties) : undefined}
              className={['day', taken && 'taken', selected && 'selected'].filter(Boolean).join(' ')}
              aria-label={`${formatDate(day)}${taken ? ', sudah terisi' : ''}`}
              onClick={() => onPick(day)}>
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>
      <ul className="legend">
        <li><i className="swatch taken" /> Sudah terisi</li>
        <li><i className="swatch selected" /> Pilihan Anda</li>
      </ul>
    </div>
  );
}
