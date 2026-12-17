import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, isBusy, isDateKey, monthCells, shiftMonth } from '../src/lib/dates.ts';
import { estimateRent, normalizePhone, safeReturnPath, topSeries } from '../src/lib/rules.ts';

test('tanggal melewati akhir bulan, tahun, dan kabisat', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(daysBetween('2026-11-29', '2026-12-02'), 3);
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
});

test('tanggal palsu ditolak', () => {
  for (const bad of ['2026-02-30', '2026-13-01', '2026-99-99', 'x', '', null]) assert.equal(isDateKey(bad), false);
  assert.equal(isDateKey('2026-02-28'), true);
});

test('rentang terisi bersifat [start, end_exclusive)', () => {
  const busy = [{ start: '2026-12-03', end_exclusive: '2026-12-07' }];
  assert.deepEqual(['2026-12-02', '2026-12-03', '2026-12-06', '2026-12-07'].map((d) => isBusy(d, busy)), [false, true, true, false]);
});

test('kalender mulai Senin', () => {
  const cells = monthCells('2026-11'); // 1 Nov 2026 hari Minggu
  assert.equal(cells.indexOf('2026-11-01'), 6);
  assert.equal(cells.at(-1), '2026-11-30');
});

test('perkiraan harga sama dengan rumus app', () => {
  const price = { amount_idr: 100000, duration_days: 3, extra_day_idr: null, deposit_idr: 0 };
  assert.equal(estimateRent(price, 1), 100000);
  assert.equal(estimateRent(price, 3), 100000);
  assert.equal(estimateRent(price, 5), 100000 + 2 * 33334);
  assert.equal(estimateRent({ ...price, extra_day_idr: 20000 }, 5), 140000);
});

test('tujuan setelah login tidak bisa ke situs lain', () => {
  for (const bad of ['https://jahat.example', '//jahat.example', '/\\jahat.example', '/\t/x', 'javascript:alert(1)', null]) {
    assert.equal(safeReturnPath(bad), '/');
  }
  assert.equal(safeReturnPath('/kostum/?id=1'), '/kostum/?id=1');
});

test('seri terpopuler diurutkan menurut jumlah, nama kosong diabaikan', () => {
  assert.deepEqual(topSeries(['B', 'A', null, 'B', ' ', 'C'], 2), ['B', 'A']);
});

test('nomor HP diubah ke format internasional dan yang janggal ditolak', () => {
  for (const ok of ['0812 3456 7890', '0812-3456-7890', '6281234567890', '+62 812 3456 7890', '(0812) 3456 7890', '0062 812 3456 7890'])
    assert.equal(normalizePhone(ok), '+6281234567890', ok);
  assert.equal(normalizePhone('+1 415 555 2671'), '+14155552671');
  for (const bad of ['', 'abc', '0812', '812345678', '+0812345678', '0812 3456 78901234567', '08123456789a']) assert.equal(normalizePhone(bad), null, bad);
});

import { parseTags, secretMatches, storeTag } from '../src/lib/revalidate.ts';

test('tag revalidasi hanya menerima catalog dan store:<slug> yang sah', () => {
  assert.deepEqual(parseTags({ tags: ['catalog', storeTag('cosrent-bjm'), 'catalog'] }), ['catalog', 'store:cosrent-bjm']);
  for (const bad of [null, {}, { tags: [] }, { tags: 'catalog' }, { tags: ['store:'] }, { tags: ['store:Abc'] },
    { tags: ['store:a--b'] }, { tags: ['product:x'] }, { tags: [1] }, { tags: Array(201).fill('catalog') }]) {
    assert.equal(parseTags(bad), null);
  }
});

test('rahasia revalidasi minimal 32 karakter dan harus sama persis', () => {
  const s = 'x'.repeat(32);
  assert.equal(secretMatches(s, s), true);
  assert.equal(secretMatches(s + 'y', s), false);
  assert.equal(secretMatches(null, s), false);
  assert.equal(secretMatches('pendek', 'pendek'), false);
  assert.equal(secretMatches('', undefined), false);
});
