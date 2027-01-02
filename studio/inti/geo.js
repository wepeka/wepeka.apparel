// Geometri 2D dasar. Satuan cm, sumbu y ke bawah. Titik = [x, y], garis = daftar titik.
export const jarak = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const campur = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const bulat = (n, d = 1) => { const k = 10 ** d; return Math.round((n + Number.EPSILON) * k) / k; };
export const jepit = (n, a, b) => Math.min(b, Math.max(a, n));

export function panjang(g) { let s = 0; for (let i = 1; i < g.length; i++) s += jarak(g[i - 1], g[i]); return s; }

export function bezier(p0, c1, c2, p1, n = 48) {
  const h = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    h.push([a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]]);
  }
  return h;
}

/** Titik di pecahan t (0..1) sepanjang garis. */
export function titikDi(g, t) {
  const target = jepit(t, 0, 1) * panjang(g); let s = 0;
  for (let i = 1; i < g.length; i++) {
    const d = jarak(g[i - 1], g[i]);
    if (s + d >= target - 1e-9) return campur(g[i - 1], g[i], d ? (target - s) / d : 0);
    s += d;
  }
  return g[g.length - 1].slice();
}
export const bagiRata = (g, n) => Array.from({ length: n + 1 }, (_, i) => titikDi(g, i / n));
export const balik = (g) => g.slice().reverse();
export const cermin = (g) => g.map(([x, y]) => [-x, y]);
export const geser = (g, dx, dy) => g.map(([x, y]) => [x + dx, y + dy]);
export const sambung = (...gs) => gs.reduce((a, g) => a.length && jarak(a[a.length - 1], g[0]) < 1e-6 ? a.concat(g.slice(1)) : a.concat(g), []);

export function kotakBatas(gs) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const g of gs) for (const [x, y] of g) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return { x: a, y: b, l: c - a, t: d - b };
}

export const pantul = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [2 * (a[0] + k * dx) - p[0], 2 * (a[1] + k * dy) - p[1]];
};

export function luas(g) { let s = 0; for (let i = 0; i < g.length; i++) { const p = g[i], q = g[(i + 1) % g.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }

function temu(p, r, q, s) {
  const k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-7) return null;
  const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / k; return [p[0] + r[0] * t, p[1] + r[1] * t];
}
const arah = (a, b) => { const d = jarak(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

/** Potong garis g oleh garis lurus a-b. Hasil: [bagian sebelum, bagian sesudah]. */
export function potong(g, a, b) {
  const sisi = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  for (let i = 1; i < g.length; i++) {
    const s0 = sisi(g[i - 1]), s1 = sisi(g[i]);
    if ((s0 <= 0 && s1 > 0) || (s0 >= 0 && s1 < 0)) {
      const p = campur(g[i - 1], g[i], s0 / (s0 - s1));
      return [g.slice(0, i).concat([p]), [p].concat(g.slice(i))];
    }
  }
  return null;
}

export function geserSejajar(g, k) { // k positif = ke kiri arah jalan (di layar y-bawah)
  if (!k) return g.map((p) => p.slice());
  return g.map((p, i) => {
    const a = i ? arah(g[i - 1], p) : arah(p, g[i + 1]), b = i < g.length - 1 ? arah(p, g[i + 1]) : a;
    const n0 = [a[1], -a[0]], n1 = [b[1], -b[0]]; let n = [n0[0] + n1[0], n0[1] + n1[1]];
    const m = Math.hypot(n[0], n[1]) || 1; n = [n[0] / m, n[1] / m];
    const c = Math.max(0.35, n[0] * n0[0] + n[1] * n0[1]);
    return [p[0] + n[0] * k / c, p[1] + n[1] * k / c];
  });
}

/**
 * Garis potong (kampuh) dari sisi-sisi tertutup. sisi = [{titik, kampuh, lipatan?}], berurutan.
 * Sisi `lipatan` (kelim) dapat sudut yang dicerminkan, supaya pas waktu dilipat ke dalam.
 */
export function garisPotong(sisi) {
  const semua = sisi.flatMap((s) => s.titik.slice(0, -1));
  const tanda = luas(semua) > 0 ? 1 : -1; // keliling searah jarum jam di layar -> luar = kiri arah jalan
  const off = sisi.map((s) => geserSejajar(s.titik, tanda * s.kampuh));
  const n = sisi.length, hasil = [];
  const ujung = off.map((g) => ({ a: g[0], da: arah(g[0], g[1]), b: g[g.length - 1], db: arah(g[g.length - 2], g[g.length - 1]) }));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, s = sisi[i], t = sisi[j], A = ujung[i], B = ujung[j];
    const isi = off[i].slice(1, -1); hasil.push(...isi);
    const P = s.titik[s.titik.length - 1];
    if ((s.lipatan || t.lipatan) && !(s.lipatan && t.lipatan)) {
      const kel = s.lipatan ? s : t, U = s.lipatan ? B : A, L = s.lipatan ? A : B; // L = kelim, U = sisi tetangga
      const dk = s.lipatan ? arah(s.titik[s.titik.length - 2], P) : arah(P, t.titik[1]);
      const pu = s.lipatan ? U.a : U.b, du = s.lipatan ? U.da : U.db;
      const Q = temu(pu, du, P, dk);
      if (Q) {
        const m = s.lipatan ? 1 : -1; // selalu dari sisi badan, lalu dicerminkan ke luar kelim
        const c = pantul([Q[0] + m * du[0], Q[1] + m * du[1]], P, [P[0] + dk[0], P[1] + dk[1]]);
        const R = temu(Q, [c[0] - Q[0], c[1] - Q[1]], s.lipatan ? L.b : L.a, dk);
        if (R && jarak(R, P) < kel.kampuh * 4 + 6) { hasil.push(...(s.lipatan ? [R, Q] : [Q, R])); continue; }
      }
    }
    const X = temu(A.b, A.db, B.a, B.da), batas = 3.2 * Math.max(s.kampuh, t.kampuh, 0.01);
    if (X && jarak(X, P) <= batas) hasil.push(X); else hasil.push(A.b, B.a);
  }
  return hasil;
}

/** Cari akar f(x)=0 dengan bagi dua. */
export function cariAkar(f, a, b, n = 60) {
  let fa = f(a), fb = f(b); if (fa * fb > 0) return Math.abs(fa) < Math.abs(fb) ? a : b;
  for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
  return (a + b) / 2;
}
