// Gambar datar (flat) depan dan belakang, dari bangun dasar yang sama dengan pola.
import { g, teks, bulatan, panah } from '../../inti/gambar.js';
import { bezier, cermin, balik, sambung, geser, titikDi, jarak, panjang } from '../../inti/geo.js';
import { bangunDasar, dasarKantong, dasarTutup, garisBawah, tinggiTutup, kancingDepan } from './pola.js';

const JH = { w: 0.07, putus: [0.35, 0.28], warna: '#121212' }; // jahitan tampak
export function gambarDatar(m, o, kantong, warna = {}, muka = 'depan', ukur = false) {
  const d = bangunDasar(m, o), B = [], isi = warna.utama || '#ffffff', L = { w: 0.16, isi, tutup: true }, dpn = muka === 'depan', hs = m.kakiKerah, sh = o.kerah === 'shanghai';
  const garisW = warna.garis || '#121212', J = { ...JH, warna: garisW }, G = (t, q = {}) => g(t, { warna: garisW, w: 0.11, ...q }); L.warna = garisW;
  const th = (d.pj ? 62 : 40) * Math.PI / 180, D = [Math.cos(th), Math.sin(th)], P = [-D[1], D[0]], di = (a, b) => [d.SP[0] + D[0] * a + P[0] * b, d.SP[1] + D[1] * a + P[1] * b];
  const wB = d.pj ? m.manset / 2 : m.bukaan, arm = dpn ? d.armDepan : d.armBelakang, leng = [], S = d.S;
  for (const s of [1, -1]) {
    const c = (t) => s > 0 ? t : cermin(t), atas = di(d.yL, d.pj ? -0.5 : 0), bw = di(d.yL, wB + (d.pj ? 0.9 : 0));
    B.push(g(c([d.SP, atas, bw, d.UA, ...balik(arm)]), { ...L, isi: warna.lengan || isi }));
    if (d.pj) {
      B.push(g(c([di(d.yL, 0), di(S, 0), di(S, wB), di(d.yL, wB)]), { ...L, isi: warna.manset || isi }), G(c([di(d.yL + 0.6, 0.5), di(d.yL + 0.6, wB - 0.5)]), J), G(c([di(S - 0.6, 0.5), di(S - 0.6, wB - 0.5)]), J));
      if (!dpn) { B.push(G(c([di(d.yL, wB * 0.36), di(d.yL - 14, wB * 0.36), di(d.yL - 15, wB * 0.36 + 1.2), di(d.yL - 14, wB * 0.36 + 2.4), di(d.yL, wB * 0.36 + 2.4)]))); const k = c([di(d.yL + m.tinggiManset / 2, wB * 0.36 + 1.2), di(d.yL - 7, wB * 0.36 + 1.2)]); k.forEach((q) => B.push(bulatan(q[0], q[1], 0.5, { isi: '#ffffff', warna: garisW, w: 0.1 }))); }
    } else B.push(G(c([di(S - 2.8, 0.2), di(S - 2.8, wB - 0.1)]), J));
  }
  const leher = dpn ? d.N.depan : d.N.belakang, setengah = sambung(leher, d.bahu, arm, [d.UA, d.HB], balik(d.kelim));
  B.push(g(sambung(setengah, cermin(balik(setengah))), L));
  const kel = o.kelim === 'lengkung' ? 0.8 : 2.4, hk = geser(d.kelim, 0, -kel); hk[hk.length - 1] = [m.bawah / 2 - 0.2, d.HB[1] - kel]; B.push(G(sambung(balik(cermin(hk)), hk), J));
  for (const s of [1, -1]) B.push(G(arm.map(([x, y]) => [s * (x - 0.8), y]).slice(2, -5), J));
  const u = d.maju ? (() => { const a = d.bahu[1][0] - d.nw, b = d.bahu[1][1], l = Math.hypot(a, b); return [-b / l * d.maju, a / l * d.maju]; })() : null;

  if (dpn) {
    if (u) for (const s of [1, -1]) { const t = [[d.nw + u[0] * 0.2, u[1]], [d.SP[0] + u[0] - 0.2, d.SP[1] + u[1]]], c = s > 0 ? t : cermin(t); B.push(g((s > 0 ? (q) => q : cermin)([d.N.H, d.SP, t[1], t[0]]), { w: 0.11, isi: warna.yoke || isi, warna: garisW, tutup: true }), G(geser(c, 0, 0.7), J)); }
    const e = m.plaket / 2; // tampak depan: kiri pemakai di kanan gambar
    B.push(g([[-e, d.N.fd], [e, d.N.fd], [e, m.panjang], [-e, m.panjang]], { w: o.plaket === 'lipat' ? 0 : 0.11, isi: warna.plaket || isi, warna: garisW, tutup: true }), G([[e, d.N.fd], [e, m.panjang]]), G([[e - 0.6, d.N.fd], [e - 0.6, m.panjang]], J)); if (o.plaket !== 'lipat') B.push(G([[-e + 0.6, d.N.fd], [-e + 0.6, m.panjang]], J));
    if (o.plaket !== 'sembunyi') for (const k of kancingDepan(m, d)) if (!k.kaki) B.push(bulatan(0, k.y, 0.58, { isi: '#ffffff', warna: garisW, w: 0.1 }), G([[0, k.y + 0.7], [0, k.y + 1.3]]));
    for (const k of kantong) {
      const s = k.sisi === 'kiri' ? 1 : -1, c = (t) => s > 0 ? t : cermin(t), f = dasarKantong(k), kt = (t0) => [[k.x + t0, k.y + (t0 ? 0.3 : 0)], [k.x + k.l - t0, k.y + (t0 ? 0.3 : 0)], ...garisBawah(f, k.l).map(([x, y]) => [k.x + Math.min(k.l - t0, Math.max(t0, x)), k.y + y - t0])];
      B.push(g(c(kt(0)), { w: 0.12, isi: warna.kantong || isi, warna: garisW, tutup: true }), G(c(kt(0.5).slice(1).concat([kt(0.5)[0]])), J));
      if (k.tutup !== 'tanpa') { const q = dasarTutup(k), y0 = k.y - 1.5; B.push(g(c([[k.x, y0], [k.x + k.l, y0], ...garisBawah(q, k.l).map(([x, y]) => [k.x + x, y0 + y])]), { w: 0.12, isi: warna.kantong || isi, warna: garisW, tutup: true }), G(c(garisBawah(q, k.l).map(([x, y]) => [k.x + Math.min(k.l - 0.5, Math.max(0.5, x)), y0 + y - 0.5])), J), bulatan(s * (k.x + k.l / 2), y0 + tinggiTutup(k) - 1.6, 0.5, { isi: '#ffffff', warna: garisW, w: 0.1 })); }
      else B.push(G(c([[k.x + 0.3, k.y + 2.6], [k.x + k.l - 0.3, k.y + 2.6]]), J));
    }
  } else {
    if (o.yoke !== 'tanpa') { const xe = (() => { for (const [x, y] of d.armBelakang) if (y >= d.yokeY) return x; return d.SP[0]; })(), y = []; for (let i = -30; i <= 30; i++) { const x = xe * i / 30; y.push([x, d.garisYoke(x)]); } const luar = d.armBelakang.filter((q) => q[1] < d.yokeY); B.push(g([...balik(cermin(d.N.belakang)), ...d.N.belakang.slice(1), ...luar, ...balik(y), ...balik(cermin(luar))], { w: 0.11, isi: warna.yoke || isi, warna: garisW, tutup: true }), G(geser(y, 0, -0.6), J)); }
    const y0 = (x) => o.yoke === 'tanpa' ? (Math.abs(x) > d.nw ? d.SP[1] * (Math.abs(x) - d.nw) / (d.SP[0] - d.nw) : d.N.bd) : d.garisYoke(x);
    if (o.lipit === 'kotak') for (const x of [-1.5, 1.5]) B.push(G([[x, y0(x)], [x, m.panjang - 14]], { w: 0.08 }));
    if (o.lipit === 'samping') for (const x of [-m.bahu * 0.3, m.bahu * 0.3]) B.push(G([[x, y0(x)], [x, m.panjang - 22]], { w: 0.08 }));
  }
  // kerah
  const kI = warna.kerah || isi, nw = d.nw, fd = d.N.fd, xa = nw * 0.8, K = { w: 0.14, isi: kI, tutup: true, warna: garisW };
  if (dpn) {
    const yc = fd - hs, atas = bezier([-xa, -hs], [-xa * 0.6, -hs - 1.3], [xa * 0.6, -hs - 1.3], [xa, -hs], 30), lipat = bezier([0.15, yc], [nw * 0.5, yc - 0.4], [nw * 0.86, fd * 0.32 - hs * 0.6], [xa, -hs], 30);
    B.push(g([...atas, ...balik(lipat), ...cermin(lipat)], { ...K, isi: warna.dalam || '#e4e3de' }), G(bezier([-nw * 0.93, -0.5], [-nw * 0.5, 1.5], [nw * 0.5, 1.5], [nw * 0.93, -0.5], 30)), g([[-2, 1.7], [2, 1.7], [2, 3.5], [-2, 3.5]], { w: 0.08, isi: '#121212', tutup: true }));
    for (const s of [-1, 1]) {
      const c = (t) => s > 0 ? t : cermin(t);
      B.push(g(c([...lipat, d.N.H, ...balik(d.N.depan)]), K)); if (sh) { B.push(G(c(lipat.map((p, i) => { const q = titikDi(d.N.depan, i / 30); return [p[0] + (q[0] - p[0]) * 0.14, p[1] + (q[1] - p[1]) * 0.14]; })), J)); continue; }
      const sud = { klasik: 40, lebar: 64, kancing: 38 }[o.kerah] * Math.PI / 180, R = m.ujungKerah - hs * 0.42, T = [Math.sin(sud) * R + 0.25, fd + Math.cos(sud) * R], sp = [nw + Math.max(0.8, m.daunKerah - hs) * 0.75, 0.55];
      const luar = bezier(T, [T[0] + (sp[0] - T[0]) * 0.45, T[1] - (T[1] - sp[1]) * 0.3], [sp[0] - 0.4, sp[1] + 3], sp, 20), sis = bezier(sp, [sp[0] - 0.2, -hs * 0.5], [xa + 0.9, -hs + 0.1], [xa, -hs], 10);
      B.push(g(c([...balik(lipat), T, ...luar.slice(1), ...sis.slice(1)]), K));
      const jh = [[0.15 + (T[0] - 0.15) * 0.16 + 0.7, yc + (T[1] - yc) * 0.16], [T[0] + 0.15, T[1] - 1.15], ...luar.slice(3).map(([x, y]) => [x - 0.55, y - 0.35])]; B.push(G(c(jh), J));
      if (o.kerah === 'kancing') B.push(bulatan(s * (T[0] + 0.1), T[1] - 1.7, 0.38, { isi: '#ffffff', warna: garisW, w: 0.09 }));
    }
    B.push(bulatan(0, fd - hs / 2, 0.52, { isi: '#ffffff', warna: garisW, w: 0.1 }));
  } else {
    const atas = bezier([-xa, -hs], [-xa * 0.6, -hs - 1.3], [xa * 0.6, -hs - 1.3], [xa, -hs], 30);
    if (sh) { B.push(g([...atas, ...balik(d.N.belakang).slice(0), ...cermin(d.N.belakang)], K)); }
    else { const j = Math.max(0.8, m.daunKerah - hs), w = nw + j * 0.75, y = d.N.bd + j * 0.8, bw = bezier([w, 0.5], [w * 0.55, y + 0.5], [-w * 0.55, y + 0.5], [-w, 0.5], 30); B.push(g([...atas, ...bw], K), G(balik(bw).map(([x, q]) => [x * 0.96, q - 0.6]), J)); }
  }

  if (ukur) {
    const H = (x, y, k) => [bulatan(x, y, 1.25, { isi: '#ffffff', w: 0.12, warna: '#C46A00' }), teks(x, y + 0.55, k, 1.6, { tebal: true })], yb = d.HB[1], W2 = m.dada / 2, bantu = (a, b) => g([a, b], { w: 0.06, warna: '#C46A00', putus: [0.5, 0.4] });
    const T = (a, b, k, t = 0.5, geserH = [0, 0]) => B.push(...panah(a, b), ...H(a[0] + (b[0] - a[0]) * t + geserH[0], a[1] + (b[1] - a[1]) * t + geserH[1], k));
    const kn = di(0, -3), kn2 = di(S, -3);
    if (dpn) {
      T([-W2, d.yA], [W2, d.yA], 'A', 0.3); T([-m.bawah / 2, m.panjang + 4], [m.bawah / 2, m.panjang + 4], 'D', 0.5); B.push(bantu([-m.bawah / 2, yb], [-m.bawah / 2, m.panjang + 4]), bantu([m.bawah / 2, yb], [m.bawah / 2, m.panjang + 4]));
      const xk = -(d.pj ? W2 + 5 : W2 + 5); B.push(bantu([-nw, 0], [xk, 0]), bantu([0, m.panjang], [xk, m.panjang])); T([xk, 0], [xk, m.panjang], 'B', d.pj ? 0.82 : 0.72);
      T([d.SP[0] - 1.2, d.SP[1]], [d.UA[0] - 1.2, d.yA], 'F', 0.5); T(kn, kn2, 'G', 0.5); B.push(bantu(d.SP, kn), bantu(di(S, 0), kn2));
      const xh = d.UA, jj = di(jarak(d.SP, d.UA) * 0.62, 0); // lebar lengan atas tegak lurus sumbu lengan
      const pj = (xh[0] - d.SP[0]) * D[0] + (xh[1] - d.SP[1]) * D[1]; T(di(pj, 0), xh, 'H', 0.5);
      T(di(S + 2, 0), di(S + 2, wB), 'I', 0.5); if (d.pj) T(di(d.yL, wB + 2.2), di(S, wB + 2.2), 'J', 0.5, [P[0] * 2.4, P[1] * 2.4]);
      if (!sh) { const s2 = { klasik: 40, lebar: 64, kancing: 38 }[o.kerah] * Math.PI / 180, R = m.ujungKerah - hs * 0.42, Tq = [-(Math.sin(s2) * R + 0.25), fd + Math.cos(s2) * R]; T([0.4, fd - hs + 0.2], [Tq[0] + 0.7, Tq[1]], 'M', 0.95, [-2.2, 2]); }
      T([-m.plaket / 2, m.panjang * 0.8], [m.plaket / 2, m.panjang * 0.8], 'O', 1, [2.4, 0]);
    } else {
      T([-d.SP[0], d.SP[1]], [d.SP[0], d.SP[1]], 'C', 0.24); if (o.yoke !== 'tanpa') T([0, d.N.bd], [0, d.garisYoke(0)], 'P', 1, [0, 2]);
      B.push(bantu([nw, 0], [d.SP[0] + 7, 0]), bantu(d.SP, [d.SP[0] + 7, d.SP[1]])); T([d.SP[0] + 6, 0], [d.SP[0] + 6, d.SP[1]], 'E', 0.5, [2.6, 0]);
      const yt = -hs - 1; T([-xa, yt - 2.6], [xa, yt - 2.6], 'K', 0.5); if (!sh) { T([nw + 5, yt + 0.4], [nw + 5, yt + 0.4 + m.daunKerah], 'L', 0.5, [2.4, -1.4]); B.push(bantu([xa, yt + 0.4], [nw + 5, yt + 0.4])); } T([-nw - 4, -hs], [-nw - 4, 0], 'N', 0.5, [-2.4, 0]);
    }
  }
  return B;
}
export const panjangJahit = (g2) => panjang(g2);
