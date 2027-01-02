// Menghitung sekali kain yang sudah jatuh untuk ukuran awal, supaya bajunya langsung tampil di web tanpa menunggu.
// Jalankan ulang kalau angka awal baju, studio/orang.js, atau pekerja-orang.js berubah: node --import ./alat/tiga.mjs alat/buat-siap.mjs
import { writeFileSync } from 'node:fs';
import { susunKain } from '../studio/baju/kemeja/kain.js';
import { susunKain as susunKaos, ukuranKaos, OPSI, AWAL_KAOS } from '../studio/baju/kaos.js';
import { simulasi } from '../studio/inti/kain.js';
import { workshirt, kemejaBiasa } from '../studio/baju/kemeja/index.js';
import { KAIN } from '../studio/inti/bahan.js';
import { kenakan } from '../studio/pekerja-orang.js';
import { ORANG, pesanOrang } from '../studio/orang.js';
const simpan = (nama, p) => { const q = new Int16Array(p.length); for (let i = 0; i < p.length; i++) { if (!Number.isFinite(p[i]) || Math.abs(p[i]) > 160) throw new Error('posisi kain rusak: ' + nama); q[i] = Math.round(p[i] * 200); } writeFileSync(new URL(`../studio/siap/${nama}.bin`, import.meta.url), Buffer.from(q.buffer)); console.log(nama, Math.round(q.byteLength / 1024) + ' KB'); };
for (const [id, t] of [['workshirt', workshirt], ['kemeja', kemejaBiasa]]) { const a = t.awal();
  for (const lengan of process.argv.includes('semua') ? ['pendek', 'panjang'] : []) simpan(`${id}-${lengan}`, simulasi({ ...susunKain(a.tabel.L, { ...a.opsi, lengan }, KAIN[a.bahan.kain].kaku), langkah: 260, ulang: 9 }, () => {}));
  for (const orang of Object.keys(ORANG)) simpan(`${id}-${orang}`, kenakan(pesanOrang(susunKain(a.tabel.L, a.opsi, KAIN[a.bahan.kain].kaku), orang, false))); }
for (const orang of Object.keys(ORANG)) simpan(`kaos-${orang}`, kenakan(pesanOrang(susunKaos(ukuranKaos(AWAL_KAOS.m), OPSI, AWAL_KAOS.kaku), orang, false)));
