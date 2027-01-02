// Membuat bentuk manekin (studio/siap/orang-*.bin) dari angka di studio/orang.js. Jalankan: node alat/buat-orang.mjs
import { writeFileSync } from 'node:fs';
import { ORANG, lengan } from '../studio/orang.js';
const jepit = (v, a, b) => Math.max(a, Math.min(b, v)), smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, smax = (a, b, k) => -smin(-a, -b, k);
const kapsul = (p, a, b, r0, r1) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = jepit((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1); return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - r0 - (r1 - r0) * t; };
const elips = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k = Math.hypot(x, y, z), g = Math.hypot(x / r[0], y / r[1], z / r[2]); return k < 1e-6 ? -Math.min(...r) : k * (k - 1) / g; };
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
function torso(o, p) {
  const R = o.cincin, y = jepit(p[1], R.at(-1)[0], R[0][0]); let j = 1; while (j < R.length - 1 && y < R[j][0]) j++;
  const t = (R[j - 1][0] - y) / (R[j - 1][0] - R[j][0]), A = R[Math.max(0, j - 2)], B = R[j - 1], C = R[j], D = R[Math.min(R.length - 1, j + 1)], [a, b, z] = [1, 2, 3].map((k) => cr(A[k], B[k], C[k], D[k], t));
  const n = 2.25, x = Math.abs(p[0]) / a, w = Math.abs(p[2] - z) / b, e = (x ** n + w ** n) ** (1 / n), d = (e - 1) * (e > 0 ? Math.min(a, b) * (1 + .5 * x / (x + w + 1e-6)) : 1), dy = Math.max(p[1] - R[0][0], R.at(-1)[0] - p[1]);
  return dy > 0 ? Math.hypot(Math.max(d, 0), dy) : d;
}
function badan(o) {
  const q = [1, -1].map((s) => lengan(o, s)), L = o.lengan, k = L.tangan;
  return (p) => {
    const m = [Math.abs(p[0]), p[1], p[2]]; let d = torso(o, p);
    d = smin(d, kapsul(m, o.bahu.a, o.bahu.b, o.bahu.ra, o.bahu.rb), 5); if (o.dada) d = smin(d, elips(m, o.dada.slice(0, 3), [o.dada[3], o.dada[3] * 1.05, o.dada[3]]), 3.4);
    d = smin(d, elips(m, o.pantat.slice(0, 3), [o.pantat[3], o.pantat[3], o.pantat[3]]), 5); d = smin(d, kapsul(m, [o.kaki.x, o.kaki.y, -.6], [o.kaki.x2, o.kaki.y2, 0], o.kaki.r[0] - .4, o.kaki.r[1] - 1.5), 3);
    const a = q[0]; let l = smin(kapsul(m, a.A, a.S, L.r[0], L.r[1]), kapsul(m, a.S, a.P, L.r[2], L.r[3]), 1);
    // tangan rileks: telapak dan jari menyatu, jempol ke depan
    const T = a.P.map((v, i) => v + a.c[i] * 4.6 * k), U = a.P.map((v, i) => v + a.c[i] * 11 * k), tip = a.P.map((v, i) => v + a.c[i] * 15.5 * k), pipih = (w) => [T[0] + (w[0] - T[0]) * 1.5, w[1], w[2]];
    l = smin(l, kapsul(pipih(m), a.P, T, 3.1 * k, 3.9 * k), 2.6); l = smin(l, kapsul(pipih(m), T, U, 3.9 * k, 3.5 * k), 1.6); l = smin(l, kapsul(pipih(m), U, [tip[0] - 1.2, tip[1], tip[2] + 1], 3.4 * k, 2.5 * k), 2);
    l = smin(l, kapsul(m, [T[0] - .5, T[1] + 1.5 * k, T[2] + 2.6 * k], [U[0] - 1, U[1] + 3.4 * k, U[2] + 3.9 * k], 1.6 * k, 1.35 * k), 1.6);
    d = smin(d, l, 2.2); d = smin(d, kapsul(p, o.leher.a, o.leher.b, o.leher.ra, o.leher.rb), 4.5);
    const H = o.kepala; return smin(d, smin(elips(p, H.c, H.r), elips(p, H.dagu, H.rd), 5), 2.2);
  };
}
function celana(o) { return (p) => { const m = [Math.abs(p[0]), p[1], p[2]], K = o.kaki; let d = smin(torso(o, p), elips(m, o.pantat.slice(0, 3), [o.pantat[3], o.pantat[3], o.pantat[3]]), 5); d = smin(d, kapsul(m, [K.x, K.y, -.6], [K.x2, K.y2, -.2], K.r[0], K.r[1]), 2.6) - 1; return smax(d, p[1] - o.pinggang, .8); }; }
function jaring(f, lo, hi, h) { // surface nets, lalu tiap titik ditarik tepat ke permukaan
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / h) + 1), id = (i, j, k) => (k * n[1] + j) * n[0] + i, F = new Float32Array(n[0] * n[1] * n[2]), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[id(i, j, k)] = f(P(i, j, k));
  const V = new Int32Array(F.length).fill(-1), v = [], ix = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let s = [0, 0, 0], m = 0;
    for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); for (let x = 0; x < 3; x++) s[x] += (a >> x & 1) + ((b >> x & 1) - (a >> x & 1)) * t; m++; }
    if (m) { V[id(i, j, k)] = v.length; v.push([lo[0] + (i + s[0] / m) * h, lo[1] + (j + s[1] / m) * h, lo[2] + (k + s[2] / m) * h]); }
  }
  const S = [1, n[0], n[0] * n[1]]; for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const o = id(i, j, k), a = F[o] < 0; for (let x = 0; x < 3; x++) if (a !== F[o + S[x]] < 0) { const u = S[(x + 1) % 3], w = S[(x + 2) % 3], q = [V[o], V[o - u], V[o - u - w], V[o - w]]; if (q.some((z) => z < 0)) continue; a ? ix.push(q[0], q[1], q[2], q[0], q[2], q[3]) : ix.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  for (const p of v) for (let r = 0; r < 3; r++) { const d = f(p), e = .05, g = [0, 1, 2].map((x) => { const a = [...p], b = [...p]; a[x] += e; b[x] -= e; return (f(a) - f(b)) / (2 * e); }), l = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1; for (let x = 0; x < 3; x++) p[x] -= jepit(d * g[x] / l, -h * .5, h * .5); }
  return { v, ix };
}
for (const [id, o] of Object.entries(ORANG)) {
  const b = jaring(badan(o), [-46, o.pinggang - 42, -14], [46, 32, 18], 1.25), c = jaring(celana(o), [-26, o.kaki.y2 + 8, -18], [26, o.pinggang + 3, 16], 1.5), kep = new Uint32Array([b.v.length, b.ix.length, c.v.length, c.ix.length]);
  const pos = new Int16Array([...b.v, ...c.v].flat().map((x) => Math.round(x * 200))), idx = new Uint16Array([...b.ix, ...c.ix]), isi = Buffer.concat([kep, pos, idx].map((x) => Buffer.from(x.buffer)));
  writeFileSync(new URL(`../studio/siap/orang-${id}.bin`, import.meta.url), isi); console.log(id, ...kep, Math.round(isi.length / 1024) + ' KB');
}
