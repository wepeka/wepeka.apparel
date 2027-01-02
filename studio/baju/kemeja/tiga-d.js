// Kemeja 3D: menampilkan hasil simulasi kain + bagian yang dijahit di atasnya.
import * as THREE from 'three';
import { halus, hitungNormal, Pencari } from '../../inti/panel.js';
import { panjang, titikDi, pantul, jarak, geser, bulat } from '../../inti/geo.js';
import { KISI } from './kain.js';
import { dasarKantong, dasarTutup, garisBawah, tinggiTutup, kancingDepan } from './pola.js';

export const V = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const lembut = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

export function mesh(pos, uv, idx, mat, col) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col || new Float32Array(pos.length).fill(1), 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

/** Lembar bertebal dari kisi titik luar + arah normal. titik[j][i] = {p, n, uv}. */
export function lembar(T, tebal, mat, tutup = true) {
  const nv = T.length - 1, nu = T[0].length - 1, pos = [], uv = [], idx = [], col = [], W = nu + 1;
  for (const b of T) for (const q of b) { pos.push(...q.p); uv.push(...q.uv); const c = q.c ?? 1; col.push(c, c, c); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  const kel = []; for (let i = 0; i < nu; i++) kel.push([0, i]); for (let j = 0; j < nv; j++) kel.push([j, nu]); for (let i = nu; i > 0; i--) kel.push([nv, i]); for (let j = nv; j > 0; j--) kel.push([j, 0]);
  const o = pos.length / 3; // dinding tepi, sudut dibulatkan sedikit
  for (const [j, i] of kel) { const q = T[j][i]; for (const [k, s] of [[0, 1], [0.35, 0.86], [1, 0.62]]) { pos.push(...V(q.p, q.n, -tebal * k)); uv.push(...q.uv); col.push(s, s, s); } }
  for (let k = 0; k < kel.length; k++) { const a = o + k * 3, b = o + (k + 1) % kel.length * 3; for (const s of [0, 1]) idx.push(a + s, b + s, a + s + 1, b + s, b + s + 1, a + s + 1); }
  if (tutup === 'bawah') { const z = pos.length / 3; for (const b of T) for (const q of b) { pos.push(...V(q.p, q.n, -tebal)); uv.push(...q.uv); col.push(.8, .8, .8); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = z + j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, c, b, d, c); } }
  return mesh(pos, uv, idx, mat, col);
}
export function beriNormal(T) { // normal dari kisi titik
  for (let j = 0; j < T.length; j++) for (let i = 0; i < T[0].length; i++) {
    const a = T[j][Math.max(0, i - 1)].p, b = T[j][Math.min(T[0].length - 1, i + 1)].p, c = T[Math.max(0, j - 1)][i].p, d = T[Math.min(T.length - 1, j + 1)][i].p;
    const n = new THREE.Vector3(d[0] - c[0], d[1] - c[1], d[2] - c[2]).cross(new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])).normalize(); T[j][i].n = [n.x, n.y, n.z];
  } return T;
}

// derau halus acak (bukan gelombang berulang) supaya kerutan tidak kelihatan berpola
const acakDi = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return (n - Math.floor(n)) * 2 - 1; };
const derau = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = lembut(x - i), b = lembut(y - j); return (acakDi(i, j, s) * (1 - a) + acakDi(i + 1, j, s) * a) * (1 - b) + (acakDi(i, j + 1, s) * (1 - a) + acakDi(i + 1, j + 1, s) * a) * b; };

export class Kemeja3D {
  constructor() { this.grup = new THREE.Group(); this.badan = new THREE.Group(); this.kantong = new THREE.Group(); this.grup.add(this.badan, this.kantong); this.bahan = {}; }

  /** Bangun ulang seluruh baju dari posisi kain. */
  bangun(kain, pos, m, o, bahan, daftarKantong, tahap = 'jadi') {
    this.k = kain; this.m = m; this.o = o; this.bahan = bahan; const f = tahap === 'jadi' ? 3 : 2; this.f = f;
    this.kosongkan(this.badan); this.benang = []; this.permukaan = {};
    const H = {}; for (const P of kain.panels) { H[P.nama] = halus(P, pos, f); H[P.nama].balik = P.balik; H[P.nama].tabung = P.tabung; H[P.nama].nama = P.nama; }
    this.kerut(H); this.rapatkan(H);
    for (const P of kain.panels) {
      const h = H[P.nama]; h.nor = hitungNormal(h, h.tabung); this.permukaan[P.nama] = new Pencari(h);
      const jenis = P.nama.startsWith('lengan') ? 'lengan' : P.nama.startsWith('manset') ? 'manset' : 'utama';
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(h.pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(h.uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(h.nor, 3));
      const idx = [], W = h.nu + 1; for (let v = 0; v < h.nv; v++) for (let u = 0; u < h.nu; u++) { const a = v * W + u, b = a + 1, c = a + W, d = c + 1; h.balik ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
      g.setIndex(idx); g.setAttribute('color', new THREE.BufferAttribute(this.bayangJahitan(h), 3));
      const ms = new THREE.Mesh(g, bahan[jenis]); ms.castShadow = ms.receiveShadow = true; ms.name = P.nama; h.mesh = ms; this.badan.add(ms);
    }
    this.H = H;
    this.tepiBawah(); this.yoke(); this.plaket(); this.manset(); this.kerah(); this.jahitanBadan(); this.label();
    this.pasangBenang(this.badan); this.gambarKantong(daftarKantong);
  }
  kosongkan(g) { g.traverse((c) => { if (c.geometry && !c.userData.bersama) c.geometry.dispose(); }); g.clear(); }

  kerut(H) { // kerutan halus kain + kerut kecil di dekat jahitan
    const w = 0.1 + 0.05 / (this.bahan.kaku || 1);
    for (const h of Object.values(H)) {
      if (h.nama.startsWith('manset')) continue; const n = hitungNormal(h, h.tabung), W = h.nu + 1, s = h.nama.length * 1.7;
      for (let v = 1; v < h.nv; v++) for (let u = 1; u < h.nu; u++) {
        const i = v * W + u, x = h.uv[i * 2], y = h.uv[i * 2 + 1], tepi = Math.min(u, h.nu - u, h.nama === 'depan' || h.nama === 'belakang' ? 99 : v) / this.f;
        const px = x + 2.5 * derau(x / 9, y / 9, s + 5), py = y + 2.5 * derau(x / 9, y / 9, s + 9), miring = h.tabung ? 0.15 : 0.45 * Math.sign(x);
        const r1 = derau((px + py * miring) / 2.6, (py - px * miring) / 6.5, s), r2 = derau(px / 1.7, py / 2.3, s + 3);
        let a = w * ((1 - 2 * Math.abs(r1)) * 0.8 + r2 * 0.45) * (0.45 + 0.55 * Math.abs(derau(x / 14, y / 14, s + 1)) * 2);
        if (tepi < 1.8) a += 0.09 * derau((h.tabung && v < 6 ? x : y) * 0.95, 1, s) * (1 - tepi / 1.8);
        if (v > h.nv - 5 && !h.nama.startsWith('lengan')) a += 0.07 * derau(x * 0.8, 3, s);
        for (let c = 0; c < 3; c++) h.pos[i * 3 + c] += n[i * 3 + c] * a;
      }
    }
  }
  rapatkan(H) { // titik di garis jahitan disamakan supaya tidak ada celah
    const D = H.depan, B = H.belakang, W = D.nu + 1, n = D.nu / 2, f = this.f, na = this.k.panels.find((p) => p.nama === 'lengan-kiri').nu / 2 * f, G = this.k.nh, nl = KISI.leher * f;
    const sal = (A, a, C, c) => { for (let k = 0; k < 3; k++) A.pos[a * 3 + k] = C.pos[c * 3 + k]; };
    for (let u = 0; u <= D.nu; u++) if (Math.abs(u - n) >= nl) sal(B, u, D, u);
    for (const u of [0, D.nu]) for (let v = na; v <= D.nv; v++) sal(B, v * W + u, D, v * W + u);
    for (const s of [1, -1]) { const L = H[s > 0 ? 'lengan-kiri' : 'lengan-kanan'], u = n + s * n; for (let k = 0; k <= na; k++) { sal(L, na + k, D, k * W + u); sal(L, na - k, B, k * W + u); }
      for (let v = 0; v <= L.nv; v++) sal(L, v * (L.nu + 1) + L.nu, L, v * (L.nu + 1)); const M = H[s > 0 ? 'manset-kiri' : 'manset-kanan']; if (M) for (let i = 0; i <= L.nu; i++) sal(M, i, L, L.nv * (L.nu + 1) + i); }
  }
  bayangJahitan(h) {
    const c = new Float32Array(h.pos.length).fill(1), W = h.nu + 1, set = (i, k) => { if (k < c[i * 3]) c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; };
    for (let v = 0; v <= h.nv; v++) { set(v * W, 0.5); set(v * W + h.nu, 0.5); set(v * W + 1, 0.85); set(v * W + h.nu - 1, 0.85); }
    for (let u = 0; u <= h.nu; u++) { set(u, 0.5); set(W + u, 0.85); } return c;
  }

  di(nama, x, y) { return this.permukaan[nama].di(x, y); }
  depan(x, y) { return this.di('depan', x, y); }

  /** Lembar yang menempel di permukaan. g(i,j) -> [x,y] koordinat pola. */
  tempel(nama, g, nu, nv, tebal, mat, naik, uvx = 0) {
    const T = []; for (let j = 0; j <= nv; j++) { const b = []; for (let i = 0; i <= nu; i++) { const [x, y] = g(i / nu, j / nv), q = this.di(nama, x, y); b.push({ p: V(q.p, q.n, tebal + (naik ? naik(i / nu, j / nv) : 0)), n: q.n, uv: [x + uvx, y] }); } T.push(b); }
    return lembar(T, tebal + 0.05, mat);
  }
  jahit(nama, garis, naik = 0.02) { this.benang.push({ titik: garis.length > 1 ? this.contoh(garis, 0.36).map(([x, y]) => { const q = this.di(nama, x, y); return { p: V(q.p, q.n, naik + 0.03), n: q.n }; }) : [] }); }
  contoh(g, langkah) { const L = panjang(g), n = Math.max(1, Math.round(L / langkah)); const h = []; let s = 0, i = 1, d = jarak(g[0], g[1]); for (let k = 0; k <= n; k++) { const t = L * k / n; while (s + d < t - 1e-9 && i < g.length - 1) { s += d; i++; d = jarak(g[i - 1], g[i]); } const f = d ? Math.min(1, (t - s) / d) : 0; h.push([g[i - 1][0] + (g[i][0] - g[i - 1][0]) * f, g[i - 1][1] + (g[i][1] - g[i - 1][1]) * f]); } return h; }
  pasangBenang(ke) {
    let n = 0; for (const b of this.benang) n += Math.max(0, b.titik.length - 1); if (!n) return;
    const g = new THREE.CapsuleGeometry(0.04, 0.2, 2, 5); g.rotateZ(Math.PI / 2); g.scale(1, 0.8, 1);
    const I = new THREE.InstancedMesh(g, this.bahan.benang, n), M = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(); let k = 0;
    for (const b of this.benang) for (let i = 1; i < b.titik.length; i++) { const a = b.titik[i - 1], c = b.titik[i]; x.set(c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]).normalize(); y.fromArray(a.n); z.crossVectors(x, y).normalize(); y.crossVectors(z, x); M.makeBasis(x, y, z); M.setPosition(...mix(a.p, c.p, 0.5)); I.setMatrixAt(k++, M); }
    I.receiveShadow = true; ke.add(I); this.benang = [];
  }

  tepiBawah() { // tebal kelim
    for (const nama of ['depan', 'belakang', 'lengan-kiri', 'lengan-kanan']) {
      const h = this.H[nama]; if (nama.startsWith('lengan') && this.o.lengan === 'panjang') continue;
      const W = h.nu + 1, q = []; for (let u = 0; u <= h.nu; u++) { const i = (h.nv * W + u) * 3; q.push(new THREE.Vector3(h.pos[i], h.pos[i + 1], h.pos[i + 2])); }
      const c = new THREE.CatmullRomCurve3(q), g = new THREE.TubeGeometry(c, h.nu, 0.13, 6); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.93), 3));
      const L = panjang(q.map((v, i) => [i * 0.6, 0])), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L, uv.getY(i) * 0.8);
      const t = new THREE.Mesh(g, nama.startsWith('lengan') ? this.bahan.lengan : this.bahan.utama); t.castShadow = true; this.badan.add(t);
    }
  }
  yoke() {
    if (this.o.yoke === 'tanpa') return; const d = this.k.dasar, sp = d.SP, H = d.N.H, mat = this.bahan.yoke;
    const nL = d.N.belakang, tepiLengan = (y) => { for (let i = 1; i < d.armBelakang.length; i++) if (d.armBelakang[i][1] >= y) return d.armBelakang[i][0]; return sp[0]; };
    const xe = tepiLengan(d.yokeY), atas = [...nL, ...d.bahu.slice(1)];
    for (const s of [1, -1]) {
      this.badan.add(this.tempelBalik('belakang', (i, j) => { const a = titikDi(atas, i), xb = xe * i, y1 = d.garisYoke(xb); const x = i > 0.98 ? a[0] + (xb - a[0]) * j : a[0] + (xb - a[0]) * j; return [s * x, a[1] + (y1 - a[1]) * j]; }, 48, 14, 0.09, mat, s));
      // bagian yoke yang maju ke depan
      const t = [-(sp[1] - H[1]), sp[0] - H[0]], l = Math.hypot(...t), u = [t[0] / l * d.maju, t[1] / l * d.maju];
      this.badan.add(this.tempelBalik('depan', (i, j) => { const a = titikDi(d.bahu, i); let x = a[0] + u[0] * j, y = a[1] + u[1] * j; if (i > 0.9) x += (this.armX(y) - x) * (i - 0.9) * 10 * (j > 0 ? 1 : 0); if (i < 0.1) x = Math.max(x, this.leherX(y) ) ; return [s * x, y]; }, 30, 5, 0.09, mat, -s));
      const g1 = Array.from({ length: 41 }, (_, k) => { const x = xe * 0.985 * k / 40; return [s * x, d.garisYoke(x) - 0.25]; }); this.jahit('belakang', g1, 0.1);
      this.jahit('depan', [0.03, 0.97].map((i) => { const a = titikDi(d.bahu, i); return [s * (a[0] + u[0] * 0.9), a[1] + u[1] * 0.9]; }), 0.1);
    }
  }
  armX(y) { const a = this.k.dasar.armDepan; for (let i = 1; i < a.length; i++) if (a[i][1] >= y) return a[i][0]; return a[a.length - 1][0]; }
  leherX(y) { const a = this.k.dasar.N.depan; for (let i = a.length - 1; i > 0; i--) if (a[i - 1][1] >= y) return a[i][0]; return 0; }
  tempelBalik(nama, g, nu, nv, tebal, mat, s) { // urutan segitiga disesuaikan sisi
    return (nama === 'belakang' ? s < 0 : s < 0) ? this.tempel(nama, g, nu, nv, tebal, mat) : this.tempel(nama, (i, j) => g(1 - i, j), nu, nv, tebal, mat);
  }

  plaket() {
    const { m, o, k } = this, d = k.dasar, e = m.plaket / 2, y0 = d.N.fd + 0.05, y1 = m.panjang - 0.05;
    if (o.plaket === 'luar' || o.plaket === 'sembunyi') {
      const kanan = o.plaket === 'luar' ? e : e + 1.4;
      this.badan.add(this.tempel('depan', (i, j) => [-e + (kanan + e) * i, y0 + (y1 - y0) * j], 8, 150, 0.12, this.bahan.plaket, (i, j) => 0.03 * Math.sin(j * 90) * (i > 0.8 || i < 0.2 ? 1 : 0.2)));
      this.jahit('depan', [[kanan - 0.6, y0 + 0.4], [kanan - 0.6, y1]], 0.13); if (o.plaket === 'luar') this.jahit('depan', [[-e + 0.6, y0 + 0.4], [-e + 0.6, y1]], 0.13);
    } else {
      // tepi lipat: lembar tipis dari tepi ke sisi
      this.badan.add(this.tempel('depan', (i, j) => [-e + 2 * e * i, y0 + (y1 - y0) * j], 8, 150, 0.07, this.bahan.plaket)); this.jahit('depan', [[e - 0.05, y0 + 0.4], [e - 0.05, y1]], 0.08);
    }
    for (const b of kancingDepan(m, d)) if (!b.kaki && o.plaket !== 'sembunyi') this.kancing(this.depan(0, b.y), 0.14, 0.56, this.badan, true);
  }

  kancing(q, naik, r, ke, lubang) {
    const g = new THREE.Group(), n = new THREE.Vector3(...q.n), bersama = this.geoKancing ||= (() => {
      const pr = [[0, 0.1], [0.5, 0.1], [0.62, 0.14], [0.74, 0.27], [0.88, 0.3], [0.98, 0.22], [1, 0.1], [0.9, 0], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)).reverse();
      return { badan: new THREE.LatheGeometry(pr, 36), lubang: new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10), benang: new THREE.CapsuleGeometry(0.06, 0.42, 2, 6) }; })();
    const b = new THREE.Mesh(bersama.badan, this.bahan.kancing); b.castShadow = b.receiveShadow = true; g.add(b);
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const h = new THREE.Mesh(bersama.lubang, this.bahan.lubang); h.position.set(x * 0.21, 0.1, z * 0.21); g.add(h); }
    for (const z of [-1, 1]) { const t = new THREE.Mesh(bersama.benang, this.bahan.benang); t.rotation.z = Math.PI / 2; t.position.set(0, 0.13, z * 0.21); g.add(t); }
    g.traverse((c) => { c.userData.bersama = true; }); g.scale.setScalar(r);
    // sumbu tegak kancing = normal kain, arah z = turun
    const turun = new THREE.Vector3(0, -1, 0).addScaledVector(n, n.y).normalize(), sam = new THREE.Vector3().crossVectors(n, turun);
    g.matrixAutoUpdate = true; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sam, n, turun)); g.position.set(...V(q.p, q.n, naik)); ke.add(g);
    if (lubang) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 1.5, 2, 6), this.bahan.lubangKancing); l.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sam, turun, n.clone())); l.position.set(...V(q.p, q.n, naik - 0.03)); ke.add(l); }
  }

  manset() {
    if (this.o.lengan !== 'panjang') return; const { m, o } = this, d = this.k.dasar, C = m.manset, h = m.tinggiManset;
    for (const s of [1, -1]) {
      const nm = s > 0 ? 'manset-kiri' : 'manset-kanan', x0 = -C / 4, bungkus = (x) => ((x + C / 2) % C + C) % C - C / 2, q = Math.min(1.8, h / 3);
      const bawah = (x) => { const t = Math.min(x, C + 2.2 - x); if (o.manset === 'serong') return t < q ? h - (q - t) : h; if (o.manset === 'bulat') return t < q ? h - q + Math.sqrt(q * q - (q - t) ** 2) : h; return h; };
      const T = []; for (let j = 0; j <= 10; j++) { const b = []; for (let i = 0; i <= 90; i++) { const L = C + 2.2, x = L * i / 90, y = bawah(x) * j / 10, r = this.di(nm, bungkus(x0 + x), y); const nk = 0.14 + 0.26 * lembut((x - C + 0.4) / 1.2); b.push({ p: V(r.p, r.n, nk), n: r.n, uv: [x, y] }); } T.push(s < 0 ? b : b.reverse()); }
      this.badan.add(lembar(T, 0.2, this.bahan.manset));
      for (const [a, b] of [[0.5, 0.5], [h - 0.5, h - 0.5]]) this.benang.push({ titik: this.contoh([[0.5, a], [C + 1.7, b]], 0.36).map(([x, y]) => { const r = this.di(nm, bungkus(x0 + x), y); return { p: V(r.p, r.n, 0.16 + 0.26 * lembut((x - C + 0.4) / 1.2)), n: r.n }; }) });
      const r = this.di(nm, bungkus(x0 + 1.1), h / 2); this.kancing(r, 0.42, 0.5, this.badan, false);
      const ln = s > 0 ? 'lengan-kiri' : 'lengan-kanan', xb = -d.ujung / 4;
      const G = (i, j) => { const w = 2.5, x = xb + (i - 0.5) * w, y1 = d.yL - 0.05, y0 = d.yL - 15 + 1.2 * Math.abs(i - 0.5) * 2; return [x, y0 + (y1 - y0) * j]; };
      this.badan.add(s < 0 ? this.tempel(ln, G, 8, 30, 0.1, this.bahan.lengan) : this.tempel(ln, (i, j) => G(1 - i, j), 8, 30, 0.1, this.bahan.lengan));
      this.jahit(ln, [[xb - 1.05, d.yL - 0.4], [xb - 1.05, d.yL - 13.6], [xb, d.yL - 14.6], [xb + 1.05, d.yL - 13.6], [xb + 1.05, d.yL - 0.4]], 0.11); this.kancing(this.di(ln, xb, d.yL - 7), 0.12, 0.45, this.badan, true);
    }
  }

  /** Titik di sekitar leher: s = jarak dari tengah depan (cm), r = jarak keluar dari jahitan leher (cm). Hasil koordinat depan yang "dibuka". */
  sekitar(s, r) {
    const d = this.k.dasar, lD = d.lD ||= panjang(d.N.depan), lB = d.lB ||= panjang(d.N.belakang), dpn = s <= lD, g = dpn ? d.N.depan : d.N.belakang, f = dpn ? s / lD : (lD + lB - s) / lB;
    const p = titikDi(g, f), a = titikDi(g, Math.max(0, f - 0.02)), b = titikDi(g, Math.min(1, f + 0.02)), l = jarak(a, b), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], q = [p[0] + n[0] * r, p[1] + n[1] * r];
    return dpn ? q : pantul(q, d.N.H, d.SP);
  }
  diBuka(q, sisi) { // koordinat depan yang dibuka -> titik 3D (lewat bahu = pindah ke belakang)
    const { H } = this.k.dasar.N, S = this.k.dasar.SP, atas = (S[0] - H[0]) * (q[1] - H[1]) - (S[1] - H[1]) * (q[0] - H[0]) < 0;
    const b = atas ? pantul(q, H, S) : q; return this.di(atas ? 'belakang' : 'depan', sisi * b[0], b[1]);
  }
  kerah() {
    const { m, o } = this, d = this.k.dasar, hs = m.kakiKerah, sh = o.kerah === 'shanghai', L = m.kerah / 2, nS = 56;
    const dasar = []; for (let i = 0; i <= nS; i++) { const s = L * i / nS, q = this.sekitar(s, 0); const kiri = this.diBuka(q, 1), kanan = this.diBuka(q, -1); dasar.push({ s, p: [(kiri.p[0] - kanan.p[0]) / 2, (kiri.p[1] + kanan.p[1]) / 2, (kiri.p[2] + kanan.p[2]) / 2] }); }
    const zt = (dasar[0].p[2] + dasar[nS].p[2]) / 2; for (const b of dasar) { const l = Math.hypot(b.p[0], b.p[2] - zt) || 1; b.r = [b.p[0] / l, 0, (b.p[2] - zt) / l]; }
    dasar[0].r = [0, 0, 1]; dasar[nS].r = [0, 0, -1];
    const ujung = 1.6, tinggi = (s) => sh && s < ujung ? hs - 1.2 + Math.sqrt(Math.max(0, 1.44 - (1.2 * (1 - s / ujung)) ** 2)) : hs;
    // garis atas kaki kerah; di depan sedikit condong keluar
    const atas = (b) => { const f = b.s / L, dp = 1 - lembut(f / 0.4), dl = 0.2 - 0.1 * dp; return [b.p[0] - b.r[0] * hs * dl, b.p[1] + tinggi(b.s) * (0.97 - 0.05 * dp), b.p[2] - b.r[2] * hs * dl]; };
    const penuh = (fn) => { const h = []; for (let i = nS; i >= 0; i--) h.push(fn(dasar[i], -1)); for (let i = sh ? 0 : 1; i <= nS; i++) h.push(fn(dasar[i], 1)); return h; };
    const cer = (p, s) => [p[0] * s, p[1], p[2]];
    if (sh) for (const s of [1, -1]) { // dua ujung bertemu di tengah depan
      const T = []; for (let j = 0; j <= 10; j++) { const b = dasar.map((x) => { const a = atas(x), q = mix(x.p, a, j / 10); return { p: cer([q[0] + (x.s < 0.01 ? 0.06 : 0), q[1], q[2] + (s > 0 ? 0.12 : 0) * (1 - lembut(x.s / 2))], s), uv: [x.s, -hs * j / 10] }; }); T.push(s > 0 ? b.reverse() : b); } T.reverse(); this.badan.add(lembar(beriNormal(T), 0.22, this.bahan.kerah, 'bawah'));
      this.benang.push({ titik: dasar.filter((_, i) => i > 0).map((x) => { const q = mix(x.p, atas(x), 0.88); return { p: cer(V(q, x.r, 0.1), s), n: cer(x.r, s) }; }).flatMap((q, i, a) => i ? [{ p: mix(a[i - 1].p, q.p, 0.5), n: q.n }, q] : [q]) });
    } else {
      const T = []; for (let j = 0; j <= 8; j++) T.push(penuh((x, s) => { const q = mix(x.p, atas(x), 1 - j / 8); return { p: cer(q, s), uv: [x.s * s, -hs * (1 - j / 8)] }; })); this.badan.add(lembar(beriNormal(T), 0.2, this.bahan.kerah, 'bawah'));
    }
    const b0 = dasar[0], t0 = atas(b0); this.kancing({ p: mix(b0.p, t0, 0.48), n: [0, 0.12, 0.99] }, 0.18, 0.52, this.badan, false);
    if (sh) return;
    // daun kerah: dari garis atas, membalik, lalu jatuh di atas bahu dan dada
    const hl = m.daunKerah, pl = m.ujungKerah, sud = { klasik: 40, lebar: 64, kancing: 38 }[o.kerah] * Math.PI / 180, R = pl - hs * 0.42, jangkau = Math.max(0.7, hl - hs * 0.92);
    const ujungK = [Math.sin(sud) * R + 0.25, d.N.fd + Math.cos(sud) * R], nT = 18; this.ujungKerah = ujungK;
    // tepi luar daun: lurus dari ujung kerah ke samping leher, lalu mengikuti leher di belakang
    const s1 = L * 0.56, P1 = this.sekitar(s1, jangkau), bawah = dasar.map((x) => { if (x.s >= s1) return this.sekitar(x.s, jangkau); const t = x.s / s1, r = this.sekitar(Math.max(x.s, 0.01), jangkau), a = [ujungK[0] + (P1[0] - ujungK[0]) * t, ujungK[1] + (P1[1] - ujungK[1]) * t], w = lembut((t - 0.7) / 0.3); return [a[0] + (r[0] - a[0]) * w, a[1] + (r[1] - a[1]) * w]; });
    const tepiDaun = (s) => { let g = dasar.map((x, i) => { const q = this.diBuka(bawah[i], s); return cer(V(q.p, q.n, 0.5), s); }); for (let r = 0; r < 14; r++) g = g.map((q, i) => i === 0 ? q : i === nS ? [0, q[1], q[2]] : mix(q, mix(g[i - 1], g[i + 1], 0.5), 0.6)); return g; };
    for (const s of [1, -1]) {
      const tepi = tepiDaun(s), T = []; for (let j = 0; j <= nT; j++) { const t = j / nT, b = dasar.map((x, i) => {
        const A0 = atas(x), A = [A0[0] + x.r[0] * 0.18 + (i === 0 ? 0.12 : 0), A0[1] + 0.12, A0[2] + x.r[2] * 0.18], w = 1 - lembut(x.s / 5), B = tepi[i], f = Math.max(0.45, 1 - 0.4 * w), C = [A[0] + x.r[0] * 1.15 * f, A[1] + 0.42, A[2] + x.r[2] * 1.15 * f], C2 = V(mix(A, B, 0.55), x.r, 0.95 * Math.max(f, 0.8)), u = 1 - t;
        const p = [0, 1, 2].map((c) => u * u * u * A[c] + 3 * u * u * t * C[c] + 3 * u * t * t * C2[c] + t * t * t * B[c]);
        return { p: cer(p, s), uv: [x.s * s, t * (hl + 1) + 20] }; }); T.push(s > 0 ? b : b.reverse()); }
      beriNormal(T); this.badan.add(lembar(T, 0.24, this.bahan.kerah, 'bawah'));
      const ke = (i) => s > 0 ? i : nS - i, tj = nT - 2, jl = []; for (let j = 2; j <= tj; j++) jl.push(T[j][ke(1)]); for (let i = 2; i <= nS; i++) jl.push(T[tj][ke(i)]);
      const pd = []; for (let i = 0; i < jl.length; i++) { if (i) { const a = jl[i - 1], b = jl[i], n = Math.max(1, Math.round(Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) / 0.36)); for (let k = 1; k <= n; k++) pd.push({ p: V(mix(a.p, b.p, k / n), a.n, 0.03), n: a.n }); } else pd.push({ p: V(jl[0].p, jl[0].n, 0.03), n: jl[0].n }); } this.benang.push({ titik: pd });
      if (o.kerah === 'kancing') { const q = T[nT - 3][ke(3)]; this.kancing(q, 0.03, 0.4, this.badan, false); }
    }
  }

  jahitanBadan() {
    const d = this.k.dasar, { m, o } = this, kel = o.kelim === 'lengkung' ? 0.8 : 2.2;
    for (const nm of ['depan', 'belakang']) {
      for (const s of [1, -1]) {
        this.jahit(nm, d.kelim.length > 2 ? geser(d.kelim, 0, -kel).map(([x, y]) => [s * x * 0.995, y]) : [[0, m.panjang - kel], [s * m.bawah / 2 * 0.995, m.panjang - kel]]);
        const arm = nm === 'depan' ? d.armDepan : d.armBelakang; for (const t of [0.25, 0.85]) this.jahit(nm, arm.map(([x, y], i) => { const a = arm[Math.max(0, i - 1)], b = arm[Math.min(arm.length - 1, i + 1)], l = jarak(a, b); return [s * (x - (b[1] - a[1]) / l * t), y + (b[0] - a[0]) / l * t * -1]; }).slice(1, -2), 0.1 * (nm === 'belakang' ? 0.3 : 0.3));
      }
    }
    if (!d.pj) for (const nm of ['lengan-kiri', 'lengan-kanan']) { const x = d.ujung / 2 - 0.2, y = d.yL - 2.5; this.jahit(nm, [[-x, y], [0, y], [x, y]]); }
    if (o.lipit !== 'tanpa') {
      const y0 = o.yoke === 'tanpa' ? d.N.bd + 0.4 : null, L = o.lipit === 'kotak' ? [-3 / 2, 3 / 2] : [-m.bahu * 0.3, m.bahu * 0.3];
      for (const x of L) { const yA = y0 ?? d.garisYoke(x), arah = o.lipit === 'kotak' ? Math.sign(x) : -Math.sign(x), pj = Math.min(26, m.panjang - yA - 12);
        // lipit = lembar tipis yang menipis ke bawah
        const G = (i, j) => [x - arah * 1.3 * i, yA + 0.1 + pj * j]; const naik = (i, j) => 0.16 * (1 - i) * (1 - j);
        this.badan.add(arah > 0 ? this.tempel('belakang', G, 5, 40, 0.02, this.bahan.utama, naik) : this.tempel('belakang', (i, j) => G(1 - i, j), 5, 40, 0.02, this.bahan.utama, (i, j) => naik(1 - i, j))); }
    }
  }
  label() {
    if (!this.bahan.label) return; const y = this.k.dasar.N.bd + 1.1, T = []; for (let j = 0; j <= 4; j++) { const b = []; for (let i = 0; i <= 10; i++) { const x = -2.6 + 5.2 * i / 10, q = this.di('belakang', x, y + 2.6 * j / 4); b.push({ p: V(q.p, q.n, -0.14), n: q.n.map((c) => -c), uv: [i / 10, 1 - j / 4] }); } T.push(b); }
    this.badan.add(lembar(T, 0.05, this.bahan.label));
  }

  // ---- kantong (dibangun sendiri supaya bisa ditarik dengan mulus) ----
  gambarKantong(daftar, aktif) {
    this.kosongkan(this.kantong); this.benang = []; this.isiKantong = daftar;
    for (const k of daftar) {
      const s = k.sisi === 'kiri' ? 1 : -1, g = new THREE.Group(); g.userData.kantong = k.id; const f = dasarKantong(k), mat = this.bahan.kantong;
      const X = (x) => s > 0 ? k.x + x : -(k.x + k.l) + x; // x lokal dari kiri layar
      const F = (x) => s > 0 ? f(x) : f(k.l - x), nu = Math.max(10, Math.round(k.l * 1.6)), nv = Math.max(10, Math.round(k.t * 1.5));
      const kembung = (i, j) => 0.05 + 0.2 * (1 - (2 * i - 1) ** 4) * (1 - j ** 3) * (0.6 + 0.4 * (1 - j));
      // kisi mengikuti tepi: titik x dirapatkan di pinggir supaya sudut bulat/serong mulus
      const rx = (i) => { const c = 0.5 - 0.5 * Math.cos(Math.PI * i); return (c * 0.6 + i * 0.4) * k.l; };
      g.add(this.tempel('depan', (i, j) => [X(rx(i)), k.y + F(rx(i)) * j], nu, nv, 0.14, mat, kembung));
      { const h = [[X(0), k.y]]; for (let i = 0; i <= 50; i++) h.push([X(k.l * i / 50), k.y + F(k.l * i / 50)]); h.push([X(k.l), k.y], [X(0), k.y]); this.bayang(h, 0.75, g); }
      const e = 0.2, jh = (t) => { const h = [[X(t), k.y + 0.2]]; for (let i = 0; i <= 40; i++) { const x = t + (k.l - 2 * t) * i / 40; h.push([X(x), k.y + F(x) - t]); } h.push([X(k.l - t), k.y + 0.2]); return h; };
      this.jahit('depan', jh(e), 0.2); this.jahit('depan', jh(e + 0.6), 0.25);
      if (k.tutup === 'tanpa') this.jahit('depan', [[X(0.4), k.y + 2.6], [X(k.l - 0.4), k.y + 2.6]], 0.36);
      else {
        const t = dasarTutup(k), y0 = k.y - 1.5, nk = (i, j) => 0.18 + 0.28 * Math.sin(Math.min(1, j * 1.15) * Math.PI * 0.72) * (1 - 0.3 * (2 * i - 1) ** 4);
        g.add(this.tempel('depan', (i, j) => [X(rx(i)), y0 + t(rx(i)) * j], nu, 10, 0.16, mat, nk));
        { const h = [[X(0.1), y0 + 2]]; for (let i = 0; i <= 50; i++) { const x = 0.1 + (k.l - 0.2) * i / 50; h.push([X(x), y0 + t(x)]); } h.push([X(k.l - 0.1), y0 + 2], [X(0.1), y0 + 2]); this.bayang(h, 0.7, g, 0.4); }
        const jt = [[X(0.45), y0 + 0.7]]; for (let i = 0; i <= 24; i++) { const x = 0.45 + (k.l - 0.9) * i / 24; jt.push([X(x), y0 + t(x) - 0.45]); } jt.push([X(k.l - 0.45), y0 + 0.7]); this.jahit('depan', jt, 0.5); this.jahit('depan', [[X(0.1), y0 + 0.5], [X(k.l - 0.1), y0 + 0.5]], 0.42);
        this.kancing(this.depan(X(k.l / 2), y0 + tinggiTutup(k) - 1.5), 0.62, 0.5, g, true);
      }
      this.pasangBenang(g);
      if (aktif === k.id) g.add(this.bingkai(k, X, F));
      this.kantong.add(g);
    }
  }
  /** Bayangan tipis di kain sekeliling lembar yang ditempel, supaya kelihatan menumpuk. garis = keliling (pola). */
  bayang(garis, lebar, ke, naik = 0.035) {
    const t = this.contoh(garis, 0.6), n = t.length - 1, pos = [], uv = [], col = [], idx = []; let L = 0; for (let i = 0; i < n; i++) L += t[i][0] * t[i + 1][1] - t[i + 1][0] * t[i][1]; const s = L > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const a = t[(i - 1 + n) % n], b = t[(i + 1) % n], l = jarak(a, b) || 1, o = [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l];
      for (const [d, al] of [[-0.12, 0.5], [0.12, 0.34], [lebar, 0]]) { const q = this.depan(t[i][0] + o[0] * d, t[i][1] + o[1] * d); pos.push(...V(q.p, q.n, naik)); col.push(0, 0, 0, al); uv.push(0, 0); }
      const u = i * 3, w = (i + 1) % n * 3; for (const k of [0, 1]) idx.push(u + k, w + k, u + k + 1, w + k, w + k + 1, u + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    ke.add(new THREE.Mesh(g, this.matBayang ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));
  }
  bingkai(k, X, F) {
    const y0 = k.tutup === 'tanpa' ? k.y : k.y - 1.5, q = [[X(-0.5), y0 - 0.5], [X(k.l + 0.5), y0 - 0.5], [X(k.l + 0.5), k.y + k.t + 0.5], [X(-0.5), k.y + k.t + 0.5], [X(-0.5), y0 - 0.5]];
    const g = new THREE.Group(), v = this.contoh(q, 0.7).map(([x, y]) => { const r = this.depan(x, y); return new THREE.Vector3(...V(r.p, r.n, 0.25)); });
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v, true), v.length * 2, 0.1, 6, true), this.bahan.sorot); g.add(t);
    const luar = k.sisi === 'kiri' ? k.l + 0.5 : -0.5, r = this.depan(X(luar), k.y + k.t + 0.5), b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), this.bahan.sorot); b.position.set(...V(r.p, r.n, 0.5)); b.userData.gagang = k.id; g.add(b);
    const jari = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); jari.position.copy(b.position); jari.userData.gagang = k.id; g.add(jari); return g; // bidang sentuh lebih besar untuk jari
  }

  /** Garis ukur di baju untuk satu kolom ukuran: daftar titik {p,n}. */
  garisUkur(id) {
    const d = this.k.dasar, { m } = this, G = (nm, g) => this.contoh(g, 0.9).map(([x, y]) => this.di(nm, x, y)), yb = m.bawah / 2;
    const L = 'lengan-kiri', K = {
      dada: () => G('depan', [[-m.dada / 2, d.yA + 0.8], [m.dada / 2, d.yA + 0.8]]), panjang: () => G('depan', [[d.nw + 0.4, 0.3], [d.nw + 0.4, m.panjang]]),
      bahu: () => G('belakang', [[-d.SP[0], d.SP[1] + 0.2], [-d.nw, 2.4], [d.nw, 2.4], [d.SP[0], d.SP[1] + 0.2]]), bawah: () => G('depan', [[-yb, d.HB[1] - 0.8], [yb, d.HB[1] - 0.8]]),
      turunBahu: () => G('depan', [[d.nw, 0.2], d.SP]), armhole: () => G('depan', d.armDepan.map(([x, y]) => [x - 0.3, y])), lenganPendek: () => G(L, [[0, 0], [0, d.yL]]),
      lenganPanjang: () => G(L, [[0, 0], [0, d.yL]]).concat(G('manset-kiri', [[0, 0], [0, m.tinggiManset]])), lenganAtas: () => G(L, [[0, d.c], [d.B, d.c]]), bukaan: () => G(L, [[0, d.yL - 0.6], [d.ujung / 2, d.yL - 0.6]]),
      manset: () => G('manset-kiri', [[-m.manset / 2, m.tinggiManset / 2], [m.manset / 2, m.tinggiManset / 2]]).map((q) => ({ p: V(q.p, q.n, 0.35), n: q.n })), tinggiManset: () => G('manset-kiri', [[m.manset / 4, 0], [m.manset / 4, m.tinggiManset]]),
      yoke: () => G('belakang', [[0, d.N.bd], [0, d.yokeT]]), plaket: () => G('depan', [[-m.plaket / 2, m.panjang * 0.55], [m.plaket / 2, m.panjang * 0.55]]),
      kerah: () => { const h = []; for (const s of [-1, 1]) { const b = []; for (let i = 0; i <= 24; i++) { const q = this.diBuka(this.sekitar(m.kerah / 2 * i / 24, 0), s); b.push({ p: [q.p[0], q.p[1] + m.kakiKerah * 0.5, q.p[2]], n: q.n }); } h.push(...(s < 0 ? b.reverse() : b.slice(1))); } return h; },
      daunKerah: () => G('belakang', [[0, d.N.bd - 0.3], [0, d.N.bd + m.daunKerah]]), ujungKerah: () => this.ujungKerah ? G('depan', [[0.4, d.N.fd], this.ujungKerah]) : [], kakiKerah: () => { const a = this.di('belakang', 0, d.N.bd).p; return [{ p: a, n: [0, 0, 1] }, { p: [a[0], a[1] + m.kakiKerah, a[2] + 0.3], n: [0, 0, 1] }]; },
    }; return K[id] ? K[id]() : null;
  }
  sudutPandang(id) { return ['bahu', 'yoke', 'daunKerah'].includes(id) ? 'belakang' : ['lenganPendek', 'lenganPanjang', 'lenganAtas', 'bukaan', 'manset', 'tinggiManset', 'armhole'].includes(id) ? 'samping' : 'depan'; }
}
export const rapikan = (n) => bulat(n, 1);
export { garisBawah };
