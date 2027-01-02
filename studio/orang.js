// Manekin cowok dan cewek untuk melihat baju saat dipakai. Semua angka cm, badan sungguhan, tidak ikut berubah dengan ukuran baju.
// Titik nol = pertemuan leher dan bahu, y ke atas, z ke depan, x positif = kiri pemakai (sama dengan mesin baju).
// Bentuk yang terlihat ada di siap/orang-*.bin, dibuat dari angka yang sama oleh alat/buat-orang.mjs.
export const ORANG = {
  cowok: {
    tinggi: 174, lingkarDada: 94, atas: 27, pinggang: -41,
    // [y, setengah lebar, setengah tebal, z tengah]
    cincin: [[-5, 13.5, 7.4, -1.6], [-12, 17, 9.8, -1], [-20, 17.5, 11.6, -.2], [-27, 16.6, 11.3, 0], [-35, 15, 10.4, .1], [-42, 14.7, 10.2, .2], [-50, 15.8, 10.8, 0], [-58, 17, 11.6, -.7], [-66, 16.6, 10.8, -.8]],
    bahu: { a: [4, -5.4, -2], ra: 5, b: [17, -10.2, -1.3], rb: 5.5 },
    lengan: { J: [17.9, -10.4, -1.2], r: [5.4, 4.2, 4.2, 2.9], atas: 29, bawah: 26, buka: [15, 8], maju: [1, 13], tangan: 1 },
    leher: { a: [0, -4, -2.4], ra: 6.3, b: [0, 9, .2], rb: 5.7 }, kepala: { c: [0, 18, .6], r: [7.7, 9.4, 9.5], dagu: [0, 10.4, 3.4], rd: [5.3, 6, 5.4] },
    kaki: { x: 8.7, r: [9.1, 8.1], y: -64, x2: 12, y2: -112 }, pantat: [7.4, -60, -5.6, 7.2], dada: null,
  },
  cewek: {
    tinggi: 160, lingkarDada: 86, atas: 25, pinggang: -36,
    cincin: [[-5, 11.4, 6.4, -1.6], [-12, 14, 8.4, -1.2], [-20, 14.3, 9, -.6], [-27, 13.2, 8.5, -.4], [-34, 12.1, 8, -.2], [-41, 13.6, 8.8, -.3], [-49, 16.2, 10.2, -1], [-56, 17.2, 10.8, -1.3], [-62, 16.6, 10, -1]],
    bahu: { a: [3.6, -4.8, -2], ra: 4.4, b: [14, -9, -1.4], rb: 4.4 },
    lengan: { J: [14.7, -9.2, -1.3], r: [4.4, 3.3, 3.3, 2.3], atas: 26, bawah: 23.5, buka: [14, 6], maju: [1, 14], tangan: .86 },
    leher: { a: [0, -4, -2.2], ra: 5.3, b: [0, 8.4, .2], rb: 4.7 }, kepala: { c: [0, 16.6, .4], r: [7.1, 8.8, 8.8], dagu: [0, 9.4, 3], rd: [4.6, 5.4, 4.8] },
    kaki: { x: 8.3, r: [8.9, 7], y: -60, x2: 10.4, y2: -104 }, pantat: [7.2, -56, -5.8, 7.4], dada: [6.9, -21.5, 5.2, 5.6],
  },
};
const rad = Math.PI / 180;
/** Siku dan pergelangan. buka = sudut dari tegak ke samping, maju = ke depan (derajat). */
export function lengan(o, s = 1, buka = o.lengan.buka, maju = o.lengan.maju) {
  const { J, atas, bawah } = o.lengan, arah = (b, m) => [s * Math.sin(b * rad), -Math.cos(b * rad) * Math.cos(m * rad), Math.sin(m * rad)], A = [s * J[0], J[1], J[2]];
  const a = arah(buka[0], maju[0]), c = arah(buka[1], maju[1]), S = A.map((v, i) => v + a[i] * atas), P = S.map((v, i) => v + c[i] * bawah); return { A, S, P, a, c };
}
/** Tinggi permukaan bahu di jarak x dari tengah, supaya leher baju duduk pas di atasnya. */
export function puncakBahu(o, x) { const { a, ra, b, rb } = o.bahu, t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t + ra + (rb - ra) * t; }
/** Badan untuk simulasi kain. mulai = letak dan arah lengan bajunya; t = 0 lengan manekin tepat di tengah lengan baju, 1 = lengan sudah turun. longgar = jarak kain ke kulit. */
export function badanUntuk(o, dy, mulai, t, longgar = .7) {
  const h = [{ jenis: 'elips', cincin: [...o.cincin.map(([y, a, b, z]) => [y + dy, a + longgar + (y < o.pinggang - 3 ? 1.5 : .3), b + longgar + (y < o.pinggang - 3 ? 1.5 : .3), z]), [o.cincin.at(-1)[0] - 30 + dy, o.cincin.at(-1)[1] + 1.4, o.cincin.at(-1)[2] - .6, -.5]] }], g = (p) => [p[0], p[1] + dy, p[2]];
  const kapsul = (a, b, r0, r1) => h.push({ jenis: 'kapsul', a: g(a), b: g(b), r0: r0 + longgar, r1: r1 + longgar }), L = o.lengan;
  kapsul(o.leher.a, o.leher.b, o.leher.ra - .5, o.leher.rb - .3);
  const c = (a, b) => a + (b - a) * t, buka = L.buka.map((v) => c(mulai.sud, v)), maju = L.maju.map((v) => c(mulai.maju, v)), J = [c(mulai.A[0], L.J[0]), c(mulai.A[1] - dy, L.J[1]), c(mulai.A[2], L.J[2])], tebal = c(.72, 1);
  // tengah badan diisi rata supaya kain membentang di antara dua paha, tidak masuk ke celahnya
  { const [, y, z, r] = o.pantat, k = o.kaki; kapsul([0, y, z], [0, y - 8, z + 1], r + 1.4, r); kapsul([0, k.y, -.6], [0, k.y2, -.2], k.r[0] + 1, k.r[1] + 1); }
  for (const s of [1, -1]) {
    const cer = ([x, y, z]) => [s * x, y, z]; kapsul(cer(o.bahu.a), cer(o.bahu.b), o.bahu.ra, o.bahu.rb);
    const q = lengan({ lengan: { ...L, J } }, s, buka, maju); kapsul(q.A, q.S, L.r[0] * tebal, L.r[1] * tebal); kapsul(q.S, q.P.map((v, i) => v + q.c[i] * 15), L.r[2] * tebal, L.r[3] * tebal);
    kapsul([s * o.kaki.x, o.kaki.y, -.6], [s * o.kaki.x2, o.kaki.y2, -.2], o.kaki.r[0] + 1.2, o.kaki.r[1] + 1.2);
    if (o.dada) { const [x, y, z, r] = o.dada; kapsul([s * x, y, z], [s * x, y - .2, z], r, r); }
    const [x, y, z, r] = o.pantat; kapsul([s * x, y, z], [s * x, y - .2, z], r + 1.6, r + 1.6);
  }
  return h;
}
/** Tinggi manekin terhadap baju: bahunya tepat di bawah ujung leher baju. k = hasil susunKain. */
export const naik = (k, orang) => -puncakBahu(ORANG[orang], k.dasar.nw) - .9;
/** Pesan untuk pekerja-orang.js. mulai = sumbu lengan baju di pola awal, tempat lengan manekin masuk. */
export function pesanOrang(k, orang, langsung) {
  const { SP, B, pj } = k.dasar, r = 2 * B / (2 * Math.PI) * .98, mulai = { A: [SP[0] - r * Math.cos(k.sud), -SP[1] - r * Math.sin(k.sud), -1], sud: k.sud / rad, maju: Math.atan(pj ? .1 : .04) / rad };
  return { orang, dy: naik(k, orang), mulai, langsung, pos: k.pos, bebas: k.bebas, ikat: k.ikat, jarak: k.jarak, kuat: k.kuat, ulang: 9 };
}
/** Untuk tiap titik manekin: posisi di sepanjang lengan (cm dari bahu), atau -1 kalau bagian badan. */
export function posisiLengan(o, p) {
  const m = [Math.abs(p[0]), p[1], p[2]], L = o.lengan, q = lengan(o), ruas = (a, b, r0, r1, lewat) => { const d = b.map((v, i) => v - a[i]), e = m.map((v, i) => v - a[i]), l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = Math.max(0, Math.min(lewat, (e[0] * d[0] + e[1] * d[1] + e[2] * d[2]) / l2)); return { d: Math.hypot(...e.map((v, i) => v - d[i] * t)) - r0 - (r1 - r0) * Math.min(1, t), s: t * Math.sqrt(l2) }; };
  const a = ruas(q.A, q.S, L.r[0], L.r[1], 1), b = ruas(q.S, q.P, L.r[2], L.r[3], 1.8), R = o.cincin, y = Math.max(R.at(-1)[0], Math.min(R[0][0], m[1])); let j = 1; while (j < R.length - 1 && y < R[j][0]) j++;
  const t = (R[j - 1][0] - y) / (R[j - 1][0] - R[j][0]), A = R[j - 1][1] + (R[j][1] - R[j - 1][1]) * t, B = R[j - 1][2] + (R[j][2] - R[j - 1][2]) * t, z = R[j - 1][3] + (R[j][3] - R[j - 1][3]) * t, e = (Math.hypot(m[0] / A, (m[2] - z) / B) - 1) * Math.min(A, B);
  return m[1] > L.J[1] + 3 || e < Math.min(a.d, b.d) ? -1 : a.d < b.d ? a.s : L.atas + b.s;
}
