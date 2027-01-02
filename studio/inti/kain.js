// Simulasi kain sederhana (position based dynamics). Umum: dipakai semua tipe baju.
// masuk: { pos:Float32Array, bebas:Uint8Array, ikat:Int32Array [a,b]*, jarak:Float32Array, kuat:Float32Array, badan:[...], langkah, ulang }
export function simulasi(d, lapor) {
  const { pos, bebas, ikat, jarak, kuat, badan } = d, n = bebas.length, m = jarak.length;
  const lama = pos.slice(), g = -0.055, redam = 0.965;
  const tabrak = () => {
    for (let i = 0; i < n; i++) {
      if (!bebas[i]) continue;
      const k = i * 3; let x = pos[k], y = pos[k + 1], z = pos[k + 2], kena = false;
      for (const b of badan) {
        if (b.jenis === 'kapsul') {
          const ax = b.b[0] - b.a[0], ay = b.b[1] - b.a[1], az = b.b[2] - b.a[2], px = x - b.a[0], py = y - b.a[1], pz = z - b.a[2];
          let t = (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az); t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = px - ax * t, qy = py - ay * t, qz = pz - az * t, r = b.r0 + (b.r1 - b.r0) * t, l = Math.hypot(qx, qy, qz);
          if (l < r && l > 1e-5) { const s = (r - l) / l; x += qx * s; y += qy * s; z += qz * s; kena = true; }
        } else { // cincin elips bertumpuk
          const R = b.cincin; if (y > R[0][0] || y < R[R.length - 1][0]) continue;
          let j = 1; while (j < R.length - 1 && y < R[j][0]) j++;
          const t = (R[j - 1][0] - y) / (R[j - 1][0] - R[j][0]), a = R[j - 1][1] + (R[j][1] - R[j - 1][1]) * t, c = R[j - 1][2] + (R[j][2] - R[j - 1][2]) * t, zc = R[j - 1][3] + (R[j][3] - R[j - 1][3]) * t;
          const e = Math.hypot(x / a, (z - zc) / c);
          if (e < 1 && e > 1e-4) { x /= e; z = zc + (z - zc) / e; kena = true; }
        }
      }
      if (kena) {
        pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
        lama[k] += (x - lama[k]) * 0.35; lama[k + 1] += (y - lama[k + 1]) * 0.35; lama[k + 2] += (z - lama[k + 2]) * 0.35; // gesek
      }
    }
  };
  for (let s = 0; s < d.langkah; s++) {
    const akhir = s / d.langkah, rd = akhir > 0.75 ? 0.9 : redam;
    for (let i = 0; i < n; i++) {
      if (!bebas[i]) continue; const k = i * 3;
      for (let c = 0; c < 3; c++) { const p = pos[k + c]; let v = (p - lama[k + c]) * rd; v = v > 1.2 ? 1.2 : v < -1.2 ? -1.2 : v; lama[k + c] = p; pos[k + c] = p + v + (c === 1 ? g : 0); }
    }
    for (let q = 0; q < d.ulang; q++) {
      for (let i = 0; i < m; i++) {
        const a = ikat[2 * i], b = ikat[2 * i + 1], wa = bebas[a], wb = bebas[b]; if (!(wa + wb)) continue;
        const A = a * 3, B = b * 3, dx = pos[B] - pos[A], dy = pos[B + 1] - pos[A + 1], dz = pos[B + 2] - pos[A + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; let kk = kuat[i];
        if (kk < 0) { if (l >= jarak[i]) continue; kk = -kk; } // hanya menahan tekuk
        const f = (l - jarak[i]) / l * kk / (wa + wb);
        if (wa) { pos[A] += dx * f; pos[A + 1] += dy * f; pos[A + 2] += dz * f; }
        if (wb) { pos[B] -= dx * f; pos[B + 1] -= dy * f; pos[B + 2] -= dz * f; }
      }
      if (q % 3 === 2 || q === d.ulang - 1) tabrak();
    }
    if (lapor && s % 25 === 24) lapor(pos, s / d.langkah);
  }
  return pos;
}
