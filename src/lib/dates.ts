/**
 * Tanggal sewa adalah tanggal kalender (tanpa jam) milik zona waktu toko, ditulis YYYY-MM-DD.
 * Semua hitungan memakai UTC supaya zona waktu browser tidak menggeser hari.
 */
const DAY = 86_400_000;

export const isDateKey = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && toKey(parseKey(v)) === v;

export function parseKey(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function toKey(time: number): string {
  const d = new Date(time);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export const addDays = (key: string, n: number) => toKey(parseKey(key) + n * DAY);

/** Jumlah hari dari start (termasuk) sampai endExclusive (tidak termasuk). */
export const daysBetween = (start: string, endExclusive: string) =>
  Math.round((parseKey(endExclusive) - parseKey(start)) / DAY);

export const isBusy = (key: string, spans: { start: string; end_exclusive: string }[]) =>
  spans.some((s) => key >= s.start && key < s.end_exclusive);

export const monthOf = (key: string) => key.slice(0, 7);

export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  return toKey(Date.UTC(y, m - 1 + n, 1)).slice(0, 7);
}

/** Sel kalender mulai hari Senin; null = kotak kosong sebelum tanggal 1. */
export function monthCells(month: string): (string | null)[] {
  const first = parseKey(`${month}-01`);
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const total = daysBetween(`${month}-01`, `${shiftMonth(month, 1)}-01`);
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: total }, (_, i) => toKey(first + i * DAY)),
  ];
}
