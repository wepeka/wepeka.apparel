// Modul kemeja. Tipe baju baru cukup menyediakan bentuk modul yang sama (lihat BACA-DULU.md).
import * as S from './spek.js';
import { susunPola, bangunDasar, kancingDepan } from './pola.js';
import { susunKain } from './kain.js';
import { Kemeja3D } from './tiga-d.js';
import { gambarDatar } from './datar.js';
import { bulat, jepit } from '../../inti/geo.js';

/** Posisi kantong untuk ukuran lain: ikut melebar dan turun sesuai selisih dada dan lubang lengan. */
export function kantongUntuk(daftar, tabel, ukuran, o) {
  return daftar.flatMap((k) => k.sisi === 'dua' ? [{ ...k, sisi: 'kiri' }, { ...k, sisi: 'kanan' }] : [k]).map((k) => { const a = tabel[k.ukuran] || tabel[ukuran], b = tabel[ukuran]; if (k.ukuran === ukuran) return { ...k };
    const da = bangunDasar(a, o), db = bangunDasar(b, o); return { ...k, x: bulat(k.x + (b.dada - a.dada) / 2 * 0.45, 1), y: bulat(k.y + (db.yA - da.yA) * 0.6, 1) }; });
}
export function jepitKantong(k, m, o) { // tetap di badan depan
  const d = bangunDasar(m, o), l = jepit(k.l, 5, Math.min(22, m.dada / 2 - m.plaket / 2 - 1.5)), t = jepit(k.t, 5, 28), y = jepit(k.y, d.N.fd + 3, m.panjang - 4 - t - (o.kelim === 'lengkung' ? 7 : 0));
  let maks = m.dada / 2 - 0.5 - l; if (y < d.yA) { const a = d.armDepan.reduce((n, q) => Math.min(n, q[1] >= Math.max(d.SP[1], y - 1.5) ? q[0] : 1e9), 1e9); maks = a - 1.2 - l; }
  return { ...k, l: bulat(l, 1), t: bulat(t, 1), x: bulat(Math.max(m.plaket / 2 + 0.3, Math.min(maks, k.x)), 1), y: bulat(y, 1) };
}

/** Bahan pelengkap untuk tech pack. */
export function kebutuhan(m, o, kantong) {
  const d = bangunDasar(m, o), depan = kancingDepan(m, d).length, tutup = kantong.filter((k) => k.tutup !== 'tanpa').length, pj = o.lengan === 'panjang';
  const kecil = (o.kerah === 'kancing' ? 2 : 0) + (pj ? 2 : 0), besar = depan + tutup + (pj ? 2 : 0);
  return { kancingBesar: besar, kancingKecil: kecil, rinci: [`${depan} depan dan kerah`, tutup && `${tutup} tutup kantong`, pj && '2 manset'].filter(Boolean).join(', '), rinciKecil: [o.kerah === 'kancing' && '2 ujung kerah', pj && '2 belahan lengan'].filter(Boolean).join(', ') };
}
export function detailJahitan(o) {
  const K = S.KAMPUH, c = (n) => String(n).replace('.', ','), pj = o.lengan === 'panjang';
  return [
    ['Bahu', o.yoke === 'tanpa' ? 'Jahit, obras' : 'Diapit dua lapis yoke', K.bahu, '1 jarum, 0,1 cm dari tepi'],
    o.yoke !== 'tanpa' && ['Yoke belakang', 'Diapit dua lapis yoke', K.yoke, '1 jarum, 0,1 cm dari tepi'],
    ['Lubang lengan', 'Jahit, obras', K.armhole, '2 jarum, 0,1 dan 0,7 cm'],
    ['Samping dan bawah lengan', 'Jahit, obras', K.sisi, 'Tanpa jahitan luar'],
    ['Plaket depan', { luar: 'Plaket terpisah, kain keras', lipat: 'Lipat dalam dua kali', sembunyi: 'Dua lapis, kancing tertutup' }[o.plaket], 1, o.plaket === 'luar' ? '0,6 cm dari kedua tepi' : '1 jarum di tepi dalam'],
    ['Kerah', o.kerah === 'shanghai' ? 'Dua lapis, kain keras' : 'Kaki dan daun, kain keras', K.kerah, '0,6 cm dari tepi'],
    ['Kantong', 'Tempel', K.kantong, '2 jarum, 0,2 dan 0,8 cm; palang di sudut atas'],
    pj && ['Manset', 'Dua lapis, kain keras', K.manset, '0,5 cm dari tepi'], pj && ['Belahan lengan', 'Plaket kotak 2,5 cm', 0.6, '0,2 cm dari tepi'],
    !pj && ['Kelim lengan', 'Lipat dua kali, jadi 2,5 cm', K.kelimLengan, '1 jarum'],
    ['Kelim bawah', o.kelim === 'lengkung' ? 'Lipat kecil, jadi 0,7 cm' : 'Lipat dua kali, jadi 2 cm', o.kelim === 'lengkung' ? 1 : K.kelimBadan, '1 jarum'],
  ].filter(Boolean).map(([a, b, k, d]) => ({ letak: a, cara: b, kampuh: c(k), tampak: d }));
}

const kantong = (sisi, x, y, l, t, bentuk, tutup) => ({ id: sisi + Math.round(x * 10) + Math.round(y * 10), sisi, x, y, l, t, bentuk, tutup, ukuran: 'L' });
export const kemeja = {
  ...S, susunPola, susunKain, Model3D: Kemeja3D, gambarDatar, kantongUntuk, jepitKantong, kebutuhan, detailJahitan,
  bidang: (o) => ({ tinggi: o.lengan === 'panjang' ? 84 : 88, lebar: o.lengan === 'panjang' ? 118 : 98 }),
};
export const workshirt = { nama: 'Work shirt', modul: kemeja, catatanUkuran: 'Lebar dan panjang dari Size Chart Phase 1', awal: () => ({
  opsi: { lengan: 'pendek', kerah: 'klasik', plaket: 'luar', manset: 'siku', yoke: 'lurus', lipit: 'kotak', kelim: 'lurus' }, tabel: structuredClone(S.TABEL_WORK),
  kantong: [kantong('dua', 6, 19.5, 13, 15.5, 'serong', 'lurus')],
  bahan: { kain: 'drill', motif: 'polos', warna: '#2b3654', warna2: '#e8e4da', bagian: [], kancing: '#1b2030', benang: '#46557f' } }) };
export const kemejaBiasa = { nama: 'Kemeja', modul: kemeja, catatanUkuran: 'Patokan L 54 × 74 cm, ukuran lain mengikuti', awal: () => ({
  opsi: { lengan: 'panjang', kerah: 'kancing', plaket: 'luar', manset: 'bulat', yoke: 'lurus', lipit: 'kotak', kelim: 'lengkung' }, tabel: structuredClone(S.TABEL_KEMEJA),
  kantong: [kantong('kiri', 6.5, 19, 11.5, 13, 'lancip', 'tanpa')],
  bahan: { kain: 'oxford', motif: 'polos', warna: '#a9c0dc', warna2: '#ffffff', bagian: [], kancing: '#f4f1ea', benang: '#c9d8ea' } }) };
