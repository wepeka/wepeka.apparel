// Kemeja sebagai kain: potongan pola dijadikan kisi, dijahit (partikel bersama), dipakaikan ke badan tak terlihat.
import { bezier, panjang, titikDi, jarak, cariAkar } from '../../inti/geo.js';
import { Panel, coons, ikatan } from '../../inti/panel.js';
import { bangunDasar } from './pola.js';

export const KISI = { leher: 7, bahu: 12, atas: 16, badan: 28, pendek: 13, panjang: 32, manset: 3 };

export function susunKain(m, o, kekakuan = 1) {
  const d = bangunDasar(m, o), G = KISI, nh = G.leher + G.bahu, nu = 2 * nh, nv = G.atas + G.badan, nl = 2 * G.atas;
  const { SP, UA, yA, N } = d, W = m.dada / 2;
  const pos = [], bebas = []; const baru = (p, b = 1) => { pos.push(...p); bebas.push(b); return bebas.length - 1; };

  // ---- cincin leher (tetap) ----
  const lD = panjang(N.depan), lB = panjang(N.belakang), ax = d.nw * 0.96, yf = N.fd * 0.88, yb = 0.9;
  const cin = (az) => Array.from({ length: 73 }, (_, i) => { const a = Math.PI * i / 72, c = (1 + Math.cos(a)) / 2; return [ax * Math.sin(a), yb - (yb + yf) * c ** 1.25, az * Math.cos(a)]; });
  const pj3 = (g) => { let s = 0; for (let i = 1; i < g.length; i++) s += Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1], g[i][2] - g[i - 1][2]); return s; };
  const az = cariAkar((z) => pj3(cin(z)) - (lD + lB), 1.5, 14), cincin = cin(az);
  const di3 = (s) => { let q = 0; for (let i = 1; i < cincin.length; i++) { const a = cincin[i - 1], b = cincin[i], e = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (q + e >= s - 1e-6) { const t = (s - q) / e; return a.map((v, k) => v + (b[k] - v) * t); } q += e; } return cincin[72].slice(); };
  const H3 = di3(lD), gz = -1.2 - H3[2], gy = -H3[1];
  const leher3 = (s, sisi) => { const p = di3(s); return [p[0] * sisi, p[1] + gy, p[2] + gz]; }; // s = jarak dari tengah depan

  // ---- badan tak terlihat ----
  const kel = 2 * m.dada, aB = (kel - Math.min(24, kel * 0.2)) / (2 * Math.PI * 0.855), bB = aB * 0.69;
  const r0 = 4.6, r1 = 5.6, bx = SP[0] - 4.6, sud = (o.lengan === 'panjang' ? 31 : 43) * Math.PI / 180;
  const badan = [{ jenis: 'elips', cincin: [[-(SP[1] + 2.5), SP[0] - 5, 6.6, -1.3], [-(yA * 0.62), aB + 1, bB * 0.9, -0.6], [-(yA + 2), aB, bB, 0], [-(yA + 18), aB * 0.94, bB * 0.92, 0], [-(m.panjang - 9), aB * 0.99, bB * 0.98, -0.3], [-(m.panjang + 14), aB * 1.0, bB * 0.98, -0.3]] }];
  for (const s of [1, -1]) {
    badan.push({ jenis: 'kapsul', a: [s * (d.nw - 1.2), -r0 - 0.35, -1.4], b: [s * bx, -SP[1] - r1 + 0.35, -1.2], r0, r1 });
    const la = Math.min(5.6, m.lenganAtas / Math.PI * 0.76), J = [s * (bx - 0.6), -SP[1] - r1 + 0.2, -1], pj = d.S + 8;
    const maju = d.pj ? 0.1 : 0.04;
    badan.push({ jenis: 'kapsul', a: J, b: [J[0] + s * Math.sin(sud) * pj, J[1] - Math.cos(sud) * pj, J[2] + maju * pj], r0: la, r1: d.pj ? m.manset / (2 * Math.PI) * 0.72 : la * 0.86 });
  }

  // ---- kisi pola ----
  const hW = m.dada / (Math.PI * 0.855), hD = hW * 0.7;
  const letak = (x, y, depan) => {
    const ax2 = Math.abs(x), ys = Math.max(0, SP[1] * (ax2 - d.nw) / (SP[0] - d.nw)), t = Math.min(1, Math.max(0, (y - ys) / (yA - ys))) ** 0.6, a = Math.min(1, ax2 / W) * Math.PI / 2;
    const X = ax2 * (1 - t) + hW * Math.sin(a) * t, Z = -1.2 * (1 - t) + (depan ? 1 : -1) * hD * Math.cos(a) * t;
    return [Math.sign(x) * X, -y, Z];
  };
  const badanPanel = (nama, lehernya, arm) => {
    const P = new Panel(nama, nu, nv);
    const at = (i) => i <= G.leher ? titikDi(lehernya, i / G.leher) : titikDi(d.bahu, (i - G.leher) / G.bahu);
    const cy = lehernya[0][1];
    for (const s of [1, -1]) {
      const Q = new Panel('', nh, nv);
      coons(Q, 0, nh, 0, G.atas, at, (i) => [W * i / nh, yA], (j) => [0, cy + (yA - cy) * j / G.atas], (j) => titikDi(arm, j / G.atas));
      coons(Q, 0, nh, G.atas, nv, (i) => [W * i / nh, yA], (i) => titikDi(d.kelim, i / nh), (j) => [0, yA + (m.panjang - yA) * j / G.badan], (j) => titikDi([UA, d.HB], j / G.badan));
      for (let v = 0; v <= nv; v++) for (let u = 0; u <= nh; u++) { const q = Q.getUV(u, v); P.setUV(nh + s * u, v, [q[0] * s, q[1]]); }
    }
    return P;
  };
  const D = badanPanel('depan', N.depan, d.armDepan), B = badanPanel('belakang', N.belakang, d.armBelakang); B.balik = true;
  const acak = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5)(77);
  for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) {
    const [x, y] = D.getUV(u, v), k = Math.abs(u - nh), s = Math.sign(u - nh) || 1;
    if (v === 0 && k <= G.leher) D.p[D.i(u, v)] = baru(leher3(lD * k / G.leher, s), 0);
    else { const p = letak(x, y, true); D.p[D.i(u, v)] = baru([p[0], p[1], p[2] + acak() * 0.5]); }
  }
  for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) {
    const [x, y] = B.getUV(u, v), k = Math.abs(u - nh), s = Math.sign(u - nh) || 1, tepi = k === nh;
    if (v === 0 && k >= G.leher) B.p[B.i(u, v)] = D.p[D.i(u, v)]; // jahitan bahu
    else if (v === 0) B.p[B.i(u, v)] = baru(leher3(lD + lB * (1 - k / G.leher), s), 0);
    else if (tepi && v >= G.atas) B.p[B.i(u, v)] = D.p[D.i(u, v)]; // jahitan samping
    else { const p = letak(x, y, false); B.p[B.i(u, v)] = baru([p[0], p[1], p[2] + acak() * 0.5]); }
  }

  const panels = [], ns = d.pj ? G.panjang : G.pendek, u2 = d.ujung / 2;
  for (const s of [1, -1]) {
    const L = new Panel(s > 0 ? 'lengan-kiri' : 'lengan-kanan', nl, ns), rL = 2 * d.B / (2 * Math.PI) * 0.98; L.balik = s > 0; L.tabung = true;
    const e1 = [Math.cos(sud), Math.sin(sud)], ar = [Math.sin(sud), -Math.cos(sud)], O = [SP[0] - rL * e1[0], -SP[1] - rL * e1[1]];
    for (let v = 0; v <= ns; v++) for (let u = 0; u <= nl; u++) {
      const k = u - G.atas, f = k / G.atas, cp = titikDi(f >= 0 ? d.cap.depan : d.cap.belakang, Math.abs(f)), bw = [u2 * f, d.yL], t = v / ns;
      const q = [cp[0] + (bw[0] - cp[0]) * t, cp[1] + (bw[1] - cp[1]) * t]; L.setUV(u, v, q);
      let id;
      if (v === 0) id = (f >= 0 ? D : B).p[D.i(nh + s * nh, Math.abs(k))]; // jahitan lubang lengan
      else if (u === nl) id = L.p[L.i(0, v)];
      else { const w = f * Math.PI, r = rL * (1 - t) + d.ujung / (2 * Math.PI) * t, a = r * Math.cos(w), c = r * Math.sin(w); id = baru([s * (O[0] + ar[0] * q[1] + e1[0] * a), O[1] + ar[1] * q[1] + e1[1] * a, -1 + c + acak() * 0.4 + (d.pj ? 0.1 : 0.04) * q[1]]); }
      L.p[L.i(u, v)] = id;
    }
    if (d.pj) {
      const M = new Panel(s > 0 ? 'manset-kiri' : 'manset-kanan', nl, G.manset); M.kaku = 3; M.balik = s > 0; M.tabung = true;
      for (let v = 0; v <= G.manset; v++) for (let u = 0; u <= nl; u++) {
        const x = m.manset * (u / nl - 0.5), y = m.tinggiManset * v / G.manset; M.setUV(u, v, [x, y]);
        if (v === 0) M.p[M.i(u, v)] = L.p[L.i(u, ns)]; else if (u === nl) M.p[M.i(u, v)] = M.p[M.i(0, v)];
        else { const w = (u - G.atas) / G.atas * Math.PI, r = m.manset / (2 * Math.PI), a = r * Math.cos(w), q = d.yL + y; M.p[M.i(u, v)] = baru([s * (O[0] + ar[0] * q + e1[0] * a), O[1] + ar[1] * q + e1[1] * a, -1 + r * Math.sin(w) + 0.1 * q]); }
      }
      panels.push(M); // didahulukan: ujung lengan mengikuti lingkar manset
    }
    panels.push(L);
  }
  panels.push(D, B);
  const I = ikatan(panels, { serong: 0.3 * kekakuan, tekuk: 0.1 * kekakuan });
  // Plaket dua-tiga lapis: tengah depan lebih kaku
  const xi = Array.from(I.ikat), xj = Array.from(I.jarak), xk = Array.from(I.kuat);
  for (const c of [-1, 0, 1]) for (let v = 0; v + 4 <= nv; v++) { const a = D.i(nh + c, v), b = D.i(nh + c, v + 4); xi.push(D.p[a], D.p[b]); xj.push(Math.abs(D.uv[b * 2 + 1] - D.uv[a * 2 + 1])); xk.push(0.35); }
  return { dasar: d, panels, pos: Float32Array.from(pos), bebas: Uint8Array.from(bebas), ikat: Int32Array.from(xi), jarak: Float32Array.from(xj), kuat: Float32Array.from(xk), badan, sud, nh, topologi: o.lengan };
}
