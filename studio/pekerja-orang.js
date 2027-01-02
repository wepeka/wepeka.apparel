// Memakaikan baju ke manekin: lengan manekin masuk ke lengan baju, lalu diturunkan pelan-pelan sambil kainnya jatuh.
// Cara hitung kainnya sama dengan inti/kain.js, ditambah penyaring supaya tiap titik hanya dicek ke bagian badan di dekatnya.
import { ORANG, badanUntuk } from './orang.js';

export function kenakan(d) {
  const o = ORANG[d.orang], n = d.bebas.length, { pos } = d, lama = pos.slice(), tahap = d.langsung ? 0 : 12, akhir = siapkan(badanUntuk(o, d.dy, d.mulai, 1));
  for (let r = 0; r < 3; r++) tabrak(akhir, (i) => !d.bebas[i]); // leher baju ditaruh di luar kulit dulu, karena titiknya diam
  { // lalu lingkarnya diratakan, karena dorongan tadi bisa membuat sudut kecil
    const c = []; for (let i = 0; i < n; i++) if (!d.bebas[i]) c.push(i); let z0 = 0; for (const i of c) z0 += pos[i * 3 + 2] / c.length; c.sort((a, b) => Math.atan2(pos[a * 3], pos[a * 3 + 2] - z0) - Math.atan2(pos[b * 3], pos[b * 3 + 2] - z0));
    for (let r = 0; r < 3; r++) { const h = c.map((i, j) => [0, 1, 2].map((k) => pos[i * 3 + k] * .5 + (pos[c[(j + 1) % c.length] * 3 + k] + pos[c[(j + c.length - 1) % c.length] * 3 + k]) * .25)); c.forEach((i, j) => pos.set(h[j], i * 3)); }
  }
  lama.set(pos); let redam = .965;
  if (tahap) jalan(siapkan(badanUntuk(o, d.dy, d.mulai, 0)), 14, d.ulang); for (let t = 1; t <= tahap; t++) jalan(siapkan(badanUntuk(o, d.dy, d.mulai, t / tahap)), 8, 7);
  jalan(akhir, d.langsung ? 40 : 52, d.ulang); redam = .88; jalan(akhir, 24, d.ulang); return pos;

  function siapkan(badan) { return badan.map((b) => { if (b.jenis !== 'kapsul') return { cincin: b.cincin, lo: b.cincin.at(-1)[0], hi: b.cincin[0][0], x0: -1e3, x1: 1e3 }; const r = Math.max(b.r0, b.r1), v = b.b.map((x, i) => x - b.a[i]); return { a: b.a, v, l2: v[0] ** 2 + v[1] ** 2 + v[2] ** 2, r0: b.r0, dr: b.r1 - b.r0, lo: Math.min(b.a[1], b.b[1]) - r, hi: Math.max(b.a[1], b.b[1]) + r, x0: Math.min(b.a[0], b.b[0]) - r, x1: Math.max(b.a[0], b.b[0]) + r }; }); }
  function tabrak(badan, hanya) {
    for (let i = 0; i < n; i++) {
      if (hanya ? !hanya(i) : !d.bebas[i]) continue; const k = i * 3; let x = pos[k], y = pos[k + 1], z = pos[k + 2], kena = false;
      for (let q = 0; q < badan.length; q++) {
        const b = badan[q]; if (y > b.hi || y < b.lo || x < b.x0 || x > b.x1) continue;
        if (b.v) {
          const px = x - b.a[0], py = y - b.a[1], pz = z - b.a[2]; let t = (px * b.v[0] + py * b.v[1] + pz * b.v[2]) / b.l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = px - b.v[0] * t, qy = py - b.v[1] * t, qz = pz - b.v[2] * t, r = b.r0 + b.dr * t, l = qx * qx + qy * qy + qz * qz; if (l < r * r && l > 1e-8) { const s = r / Math.sqrt(l) - 1; x += qx * s; y += qy * s; z += qz * s; kena = true; }
        } else {
          const R = b.cincin; let j = 1; while (j < R.length - 1 && y < R[j][0]) j++; const t = (R[j - 1][0] - y) / (R[j - 1][0] - R[j][0]), a = R[j - 1][1] + (R[j][1] - R[j - 1][1]) * t, c = R[j - 1][2] + (R[j][2] - R[j - 1][2]) * t, zc = R[j - 1][3] + (R[j][3] - R[j - 1][3]) * t, u = x / a, w = (z - zc) / c, e = u * u + w * w;
          if (e < 1 && e > 1e-6) { const s = 1 / Math.sqrt(e); x *= s; z = zc + (z - zc) * s; kena = true; }
        }
      }
      if (kena) { pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; lama[k] += (x - lama[k]) * .35; lama[k + 1] += (y - lama[k + 1]) * .35; lama[k + 2] += (z - lama[k + 2]) * .35; }
    }
  }
  function jalan(badan, langkah, ulang) {
    const { bebas, ikat, jarak, kuat } = d, m = jarak.length;
    for (let s = 0; s < langkah; s++) {
      for (let i = 0; i < n; i++) { if (!bebas[i]) continue; const k = i * 3; for (let c = 0; c < 3; c++) { const p = pos[k + c]; let v = (p - lama[k + c]) * redam; v = v > 1.2 ? 1.2 : v < -1.2 ? -1.2 : v; lama[k + c] = p; pos[k + c] = p + v - (c === 1 ? .055 : 0); } }
      for (let q = 0; q < ulang; q++) {
        for (let i = 0; i < m; i++) {
          const a = ikat[2 * i], b = ikat[2 * i + 1], wa = bebas[a], wb = bebas[b]; if (!(wa + wb)) continue; const A = a * 3, B = b * 3, dx = pos[B] - pos[A], dy = pos[B + 1] - pos[A + 1], dz = pos[B + 2] - pos[A + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; let kk = kuat[i]; if (kk < 0) { if (l >= jarak[i]) continue; kk = -kk; }
          const f = (l - jarak[i]) / l * kk / (wa + wb); if (wa) { pos[A] += dx * f; pos[A + 1] += dy * f; pos[A + 2] += dz * f; } if (wb) { pos[B] -= dx * f; pos[B + 1] -= dy * f; pos[B + 2] -= dz * f; }
        }
        if (q % 3 === 2 || q === ulang - 1) tabrak(badan);
      }
    }
  }
}
if (typeof DedicatedWorkerGlobalScope !== 'undefined') onmessage = ({ data: d }) => postMessage({ id: d.id, pos: kenakan(d), selesai: true });
