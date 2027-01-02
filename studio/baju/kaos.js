// Kaos sebagai kain 3D, dipakai saat kaosnya dikenakan manekin. Polanya memakai mesin kemeja, lalu kerah dan plaketnya diganti rib leher kaos.
import { Kemeja3D, V, mix, lembar, beriNormal, lembut } from './kemeja/tiga-d.js';
import { KISI, susunKain as susun } from './kemeja/kain.js';
import { panjang } from '../inti/geo.js';

const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
export const OPSI = { lengan: 'pendek', kerah: 'kaos', plaket: 'tanpa', manset: 'siku', yoke: 'tanpa', lipit: 'tanpa', kelim: 'lurus' };
/** Kaos yang pertama kali tampil: oversize L, cotton combed 24s. Kainnya sudah dihitung di siap/kaos-*.bin. */
export const AWAL_KAOS = { m: { lebar: 58, panjang: 74, lengan: 24, bukaan: 22 }, kaku: .65 };
/** Empat ukuran kaos di web -> ukuran lengkap yang dibutuhkan mesin pola. */
export function ukuranKaos({ lebar, panjang: p, lengan, bukaan }) {
  const bahu = jepit(lebar * .87 + Math.max(0, lebar - 54) * .7, 30, lebar - 3), atas = bukaan + 1.5, rata = jepit((lengan - 30) / 28, 0, 1);
  return { dada: lebar, panjang: p, bahu, bawah: lebar, turunBahu: 5, armhole: jepit(bukaan + 3.5, Math.max(17, (lebar - bahu) / 2 + 9), p - 18), lenganPendek: lengan, lenganPanjang: lengan, lenganAtas: atas, bukaan: bukaan * (1 - .42 * rata), manset: 20, tinggiManset: 4, kerah: 47, daunKerah: 0, ujungKerah: 0, kakiKerah: 0, plaket: 0, yoke: 8 };
}
/** Lengan panjang butuh kisi lebih rapat supaya lipatannya tetap halus. */
export function susunKain(m, o, kaku) { const n = KISI.pendek; KISI.pendek = m.lenganPendek > 34 ? 26 : n; let k; try { k = susun(m, o, kaku); } finally { KISI.pendek = n; }
  const n3 = 3 * (KISI.atas + KISI.badan - 3), j = k.jarak.length - n3; return { ...k, ikat: k.ikat.slice(0, 2 * j), jarak: k.jarak.slice(0, j), kuat: k.kuat.slice(0, j) }; } // kaos tidak punya plaket, jadi penguat tengah depannya dilepas

export class Kaos3D extends Kemeja3D {
  plaket() {} manset() {}
  kerah() { // rib leher 2 cm, mengikuti lubang leher kaosnya
    const d = this.k.dasar, L = panjang(d.N.depan) + panjang(d.N.belakang), n = 64, T = [], rib = 2;
    const tepi = []; for (let i = 0; i < 2 * n; i++) { const s = i <= n ? 1 : -1, t = L * (i <= n ? i : 2 * n - i) / n, a = this.diBuka(this.sekitar(t, 0), s), b = this.diBuka(this.sekitar(t, 1.3), s); tepi.push({ a, b, t, s }); }
    // garis jahitan lehernya diratakan dulu, supaya ribnya melingkar mulus tanpa sudut di samping leher
    const rata = (ambil, taruh) => { let h = tepi.map(ambil); const N = h.length; for (let r = 0; r < 36; r++) h = h.map((p, i) => mix(p, mix(h[(i + N - 1) % N], h[(i + 1) % N], .5), .6)); tepi.forEach((q, i) => taruh(q, h[i])); };
    rata((q) => q.a.p, (q, p) => { q.a = { ...q.a, p }; }); rata((q) => q.b.p, (q, p) => { q.b = { ...q.b, p }; }); rata((q) => q.b.n, (q, p) => { const l = Math.hypot(...p) || 1; q.b.n = p.map((v) => v / l); });
    for (let j = 0; j <= 7; j++) { const f = j / 7; T.push([...tepi, tepi[0]].map((q) => {
      let u = [0, 1, 2].map((k) => q.a.p[k] - q.b.p[k]); const l = Math.hypot(...u) || 1; u = u.map((v) => v / l); const dpn = 1 - lembut(q.t / L * 1.6), w = [u[0] * .75, u[1] * .75 + .42 + .1 * (1 - dpn), u[2] * .75], g = Math.hypot(...w);
      const p = V(V(q.a.p, q.b.n, .1 + .1 * Math.sin(f * Math.PI)), w, (-.95 + (rib + .95) * f) / g); return { p, uv: [q.s * q.t, -rib * f], n: q.b.n }; })); }
    T.reverse(); beriNormal(T); const arah = T[3][0].n[2] < 0; if (arah) { for (const b of T) b.reverse(); beriNormal(T); }
    for (const b of T) b.forEach((q, i) => { q.c = i % 2 ? .86 : 1; }); this.badan.add(lembar(T, .22, this.bahan.kerah, 'bawah'));
    for (const r of [.3, .75]) this.benang.push({ titik: [...tepi, tepi[0]].flatMap((q, i, h) => { const p = V(mix(q.a.p, q.b.p, r / 1.3), q.b.n, .13), e = { p, n: q.b.n }; if (!i) return [e]; const o = h[i - 1], z = V(mix(o.a.p, o.b.p, r / 1.3), o.b.n, .13); return [{ p: mix(z, p, .5), n: q.b.n }, e]; }) });
  }
}
