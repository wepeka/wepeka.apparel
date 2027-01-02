// Panel kain = kisi (nu x nv) dengan koordinat pola (cm) dan nomor partikel.
export class Panel {
  constructor(nama, nu, nv) { this.nama = nama; this.nu = nu; this.nv = nv; this.uv = new Float32Array((nu + 1) * (nv + 1) * 2); this.p = new Int32Array((nu + 1) * (nv + 1)).fill(-1); }
  i(u, v) { return v * (this.nu + 1) + u; }
  setUV(u, v, q) { const k = this.i(u, v) * 2; this.uv[k] = q[0]; this.uv[k + 1] = q[1]; }
  getUV(u, v) { const k = this.i(u, v) * 2; return [this.uv[k], this.uv[k + 1]]; }
}

/** Isi bagian kisi dengan bidang Coons dari empat tepi (masing-masing fungsi indeks -> titik). */
export function coons(P, u0, u1, v0, v1, atas, bawah, kiri, kanan) {
  const nu = u1 - u0, nv = v1 - v0, a = atas(0), b = atas(nu), c = bawah(0), d = bawah(nu);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const s = i / nu, t = j / nv, T = atas(i), B = bawah(i), L = kiri(j), R = kanan(j), q = [0, 0];
    for (const k of [0, 1]) q[k] = (1 - t) * T[k] + t * B[k] + (1 - s) * L[k] + s * R[k] - ((1 - s) * (1 - t) * a[k] + s * (1 - t) * b[k] + (1 - s) * t * c[k] + s * t * d[k]);
    P.setUV(u0 + i, v0 + j, q);
  }
}

/** Ikatan kain dari panel: benang (kaku), serong (lentur), tekuk (halus). */
export function ikatan(panels, { serong = 0.35, tekuk = 0.12 } = {}) {
  const I = [], J = [], K = [], ada = new Set();
  const tambah = (P, u, v, a, b, k, tanda) => {
    if (a > P.nu || b > P.nv || a < 0) return; const p = P.p[P.i(u, v)], q = P.p[P.i(a, b)]; if (p === q) return;
    const id = p < q ? p * 1e5 + q : q * 1e5 + p; if (ada.has(id + tanda)) return; ada.add(id + tanda);
    const x = P.getUV(u, v), y = P.getUV(a, b); I.push(p, q); J.push(Math.hypot(x[0] - y[0], x[1] - y[1])); K.push(k);
  };
  for (const P of panels) for (let v = 0; v <= P.nv; v++) for (let u = 0; u <= P.nu; u++) {
    tambah(P, u, v, u + 1, v, 1, 'a'); tambah(P, u, v, u, v + 1, 1, 'a');
    tambah(P, u, v, u + 1, v + 1, serong * (P.kaku || 1), 'b'); tambah(P, u, v, u - 1, v + 1, serong * (P.kaku || 1), 'b');
    const t = Math.min(1, tekuk * (P.kaku || 1));
    tambah(P, u, v, u + 2, v, t, 'c'); tambah(P, u, v, u, v + 2, t, 'c');
  }
  return { ikat: Int32Array.from(I), jarak: Float32Array.from(J), kuat: Float32Array.from(K) };
}

const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Haluskan panel untuk ditampilkan: tiap kotak kain dibagi f x f dengan kurva Catmull-Rom. */
export function halus(P, pos, f) {
  const NU = P.nu * f, NV = P.nv * f, H = { nu: NU, nv: NV, pos: new Float32Array((NU + 1) * (NV + 1) * 3), uv: new Float32Array((NU + 1) * (NV + 1) * 2) };
  const ambil = (u, v, c) => pos[P.p[v * (P.nu + 1) + u] * 3 + c];
  const uvA = (u, v, c) => P.uv[(v * (P.nu + 1) + u) * 2 + c];
  const g = (A, u, v, c) => { // ujung diperpanjang lurus
    if (u < 0) return 2 * g(A, 0, v, c) - g(A, 1, v, c); if (u > P.nu) return 2 * g(A, P.nu, v, c) - g(A, P.nu - 1, v, c);
    if (v < 0) return 2 * g(A, u, 0, c) - g(A, u, 1, c); if (v > P.nv) return 2 * g(A, u, P.nv, c) - g(A, u, P.nv - 1, c);
    return A(u, v, c);
  };
  // dua tahap: arah u lalu arah v
  for (const [A, dim, keluar] of [[ambil, 3, H.pos], [uvA, 2, H.uv]]) {
    const T = new Float32Array((NU + 1) * (P.nv + 3) * dim);
    for (let v = -1; v <= P.nv + 1; v++) for (let U = 0; U <= NU; U++) {
      const u = Math.min(P.nu - 1, Math.floor(U / f)), t = U / f - u;
      for (let c = 0; c < dim; c++) T[((v + 1) * (NU + 1) + U) * dim + c] = dim === 2 ? g(A, u, v, c) * (1 - t) + g(A, u + 1, v, c) * t : cr(g(A, u - 1, v, c), g(A, u, v, c), g(A, u + 1, v, c), g(A, u + 2, v, c), t);
    }
    for (let V = 0; V <= NV; V++) { const v = Math.min(P.nv - 1, Math.floor(V / f)), t = V / f - v;
      for (let U = 0; U <= NU; U++) for (let c = 0; c < dim; c++) {
        const q = (w) => T[(jep(w, 0, P.nv + 2) * (NU + 1) + U) * dim + c];
        keluar[(V * (NU + 1) + U) * dim + c] = dim === 2 ? q(v + 1) * (1 - t) + q(v + 2) * t : cr(q(v), q(v + 1), q(v + 2), q(v + 3), t);
      } }
  }
  return H;
}
const jep = (n, a, b) => Math.min(b, Math.max(a, n));

export function hitungNormal(H, tutupU = false) {
  const { nu, nv, pos } = H, N = new Float32Array(pos.length), W = nu + 1;
  for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) {
    const a = tutupU && u === 0 ? nu - 1 : Math.max(0, u - 1), b = tutupU && u === nu ? 1 : Math.min(nu, u + 1), c = Math.max(0, v - 1), d = Math.min(nv, v + 1);
    const A = (v * W + a) * 3, B = (v * W + b) * 3, C = (c * W + u) * 3, D = (d * W + u) * 3;
    const x1 = pos[B] - pos[A], y1 = pos[B + 1] - pos[A + 1], z1 = pos[B + 2] - pos[A + 2], x2 = pos[D] - pos[C], y2 = pos[D + 1] - pos[C + 1], z2 = pos[D + 2] - pos[C + 2];
    let x = y2 * z1 - z2 * y1, y = z2 * x1 - x2 * z1, z = x2 * y1 - y2 * x1; const l = Math.hypot(x, y, z) || 1, k = (v * W + u) * 3, s = H.balik ? -1 : 1;
    N[k] = s * x / l; N[k + 1] = s * y / l; N[k + 2] = s * z / l;
  }
  return N;
}

/** Cari titik 3D dari koordinat pola (cm). Inilah yang membuat kantong menempel dan tercatat dalam cm. */
export class Pencari {
  constructor(H, sel = 2) {
    this.H = H; this.sel = sel; this.peta = new Map(); const W = H.nu + 1;
    for (let v = 0; v < H.nv; v++) for (let u = 0; u < H.nu; u++) {
      const q = [v * W + u, v * W + u + 1, (v + 1) * W + u, (v + 1) * W + u + 1]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const i of q) { const x = H.uv[i * 2], y = H.uv[i * 2 + 1]; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
      for (let i = Math.floor(a / sel); i <= Math.floor(c / sel); i++) for (let j = Math.floor(b / sel); j <= Math.floor(d / sel); j++) { const k = i * 4096 + j; (this.peta.get(k) || this.peta.set(k, []).get(k)).push(q); }
    }
  }
  di(x, y) {
    const H = this.H, U = H.uv, s = this.sel, calon = this.peta.get(Math.floor(x / s) * 4096 + Math.floor(y / s)) || [];
    let baik = null, em = 1e9;
    for (const q of calon) for (const [a, b, c] of [[q[0], q[1], q[2]], [q[3], q[2], q[1]]]) {
      const x0 = U[a * 2], y0 = U[a * 2 + 1], x1 = U[b * 2] - x0, y1 = U[b * 2 + 1] - y0, x2 = U[c * 2] - x0, y2 = U[c * 2 + 1] - y0, D = x1 * y2 - x2 * y1; if (Math.abs(D) < 1e-9) continue;
      const s1 = ((x - x0) * y2 - (y - y0) * x2) / D, s2 = ((y - y0) * x1 - (x - x0) * y1) / D, e = Math.max(-s1, -s2, s1 + s2 - 1);
      if (e < em) { em = e; baik = [a, b, c, s1, s2]; if (e <= 1e-4) return this.hasil(baik); }
    }
    if (baik && em < 1.5) return this.hasil(baik);
    // di luar kain: ambil titik terdekat
    let k = 0, m = 1e9; for (let i = 0; i < U.length / 2; i++) { const e = (U[i * 2] - x) ** 2 + (U[i * 2 + 1] - y) ** 2; if (e < m) { m = e; k = i; } }
    return this.hasil([k, k, k, 0, 0]);
  }
  hasil([a, b, c, s, t]) {
    const { pos, nor } = this.H, w = 1 - s - t, p = [], n = [];
    for (let i = 0; i < 3; i++) { p.push(pos[a * 3 + i] * w + pos[b * 3 + i] * s + pos[c * 3 + i] * t); n.push(nor[a * 3 + i] * w + nor[b * 3 + i] * s + nor[c * 3 + i] * t); }
    const l = Math.hypot(...n) || 1; return { p, n: n.map((q) => q / l) };
  }
}
