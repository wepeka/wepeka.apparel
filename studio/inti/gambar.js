// Gambar garis netral: daftar bentuk dalam cm -> SVG atau PDF. Satu sumber untuk layar dan cetak.
// bentuk: {j:'g', t:[[x,y]..], w, warna, putus, isi, tutup} | {j:'t', x, y, s, teks, rata, tebal, putar, warna} | {j:'o', x, y, r, isi, warna, w}
export const g = (t, o = {}) => ({ j: 'g', t, w: 0.06, warna: '#121212', ...o });
export const teks = (x, y, isi, s = 1, o = {}) => ({ j: 't', x, y, teks: String(isi), s, rata: 'tengah', warna: '#121212', ...o });
export const bulatan = (x, y, r, o = {}) => ({ j: 'o', x, y, r, w: 0.05, warna: '#121212', ...o });
const f = (n) => Math.round(n * 1000) / 1000;
const aman = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function keSVG(B, { x, y, l, t }, { satuan = '', kelas = '', font = 'Hanken Grotesk, Arial, sans-serif', latar = '', nama = '' } = {}) {
  const u = satuan === 'mm' ? 10 : 1; // berkas cetak: 1 satuan = 1 mm supaya skala 1:1
  const isi = B.map((b) => {
    if (b.j === 'g') return `<path d="${b.t.map((p, i) => (i ? 'L' : 'M') + f(p[0] * u) + ' ' + f(p[1] * u)).join('')}${b.tutup ? 'Z' : ''}" fill="${b.isi || 'none'}" stroke="${b.w ? b.warna : 'none'}" stroke-width="${f(b.w * u)}"${b.putus ? ` stroke-dasharray="${b.putus.map((q) => f(q * u)).join(' ')}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    if (b.j === 'o') return `<circle cx="${f(b.x * u)}" cy="${f(b.y * u)}" r="${f(b.r * u)}" fill="${b.isi || 'none'}" stroke="${b.w ? b.warna : 'none'}" stroke-width="${f(b.w * u)}"/>`;
    return `<text x="${f(b.x * u)}" y="${f(b.y * u)}" font-size="${f(b.s * u)}" text-anchor="${{ tengah: 'middle', kiri: 'start', kanan: 'end' }[b.rata]}"${b.tebal ? ' font-weight="700"' : ''} fill="${b.warna}"${b.putar ? ` transform="rotate(${b.putar} ${f(b.x * u)} ${f(b.y * u)})"` : ''}>${aman(b.teks)}</text>`;
  }).join('\n');
  const uk = satuan === 'mm' ? ` width="${f(l * 10)}mm" height="${f(t * 10)}mm"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg"${uk} viewBox="${f(x * u)} ${f(y * u)} ${f(l * u)} ${f(t * u)}"${kelas ? ` class="${kelas}"` : ''} font-family="${font}"${nama ? ` role="img" aria-label="${aman(nama)}"` : ''}>${latar ? `<rect x="${f(x * u)}" y="${f(y * u)}" width="${f(l * u)}" height="${f(t * u)}" fill="${latar}"/>` : ''}\n${isi}\n</svg>`;
}

/** Gambar ke jsPDF. skala = mm per cm (10 = 1:1). ox, oy = letak titik nol gambar di halaman (mm). */
export function kePDF(doc, B, { skala = 10, ox = 0, oy = 0, minGaris = 0.1 } = {}) {
  const X = (x) => ox + x * skala, Y = (y) => oy + y * skala;
  for (const b of B) {
    if (b.j === 't') { doc.setFont('Hanken', b.tebal ? 'bold' : 'normal'); doc.setFontSize(b.s * skala / 0.3528); doc.setTextColor(b.warna); doc.text(b.teks, X(b.x), Y(b.y), { align: { tengah: 'center', kiri: 'left', kanan: 'right' }[b.rata], angle: b.putar ? -b.putar : 0 }); continue; }
    if (b.w) { doc.setDrawColor(b.warna); doc.setLineWidth(Math.max(minGaris, b.w * skala)); } doc.setLineDashPattern(b.putus ? b.putus.map((q) => q * skala) : [], 0); if (b.isi) doc.setFillColor(b.isi);
    const cara = b.isi ? (b.w ? 'FD' : 'F') : 'S';
    if (b.j === 'o') doc.circle(X(b.x), Y(b.y), b.r * skala, cara);
    else { const d = b.t.slice(1).map((p, i) => [(p[0] - b.t[i][0]) * skala, (p[1] - b.t[i][1]) * skala]); doc.lines(d, X(b.t[0][0]), Y(b.t[0][1]), [1, 1], cara, !!b.tutup); }
  }
  doc.setLineDashPattern([], 0);
}
export function batas(B) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const m = (x, y, r = 0) => { a = Math.min(a, x - r); b = Math.min(b, y - r); c = Math.max(c, x + r); d = Math.max(d, y + r); }; for (const q of B) q.j === 'g' ? q.t.forEach((p) => m(...p)) : m(q.x, q.y, q.r || q.s * 0.6); return { x: a, y: b, l: c - a, t: d - b }; }
export const pindah = (B, dx, dy) => B.map((b) => b.j === 'g' ? { ...b, t: b.t.map(([x, y]) => [x + dx, y + dy]) } : { ...b, x: b.x + dx, y: b.y + dy });
export const angka = (n, d = 1) => (Math.round((n + 1e-9) * 10 ** d) / 10 ** d).toFixed(d).replace(/\.0$/, '').replace('.', ',');
export function panah(a, b, o = {}) { // garis ukur berujung dua panah
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], k = Math.min(1.1, d / 3), W = { w: 0.12, warna: '#C46A00', ...o };
  const uj = (p, s) => ({ j: 'g', t: [p, [p[0] + s * u[0] * k - u[1] * k * 0.32, p[1] + s * u[1] * k + u[0] * k * 0.32], [p[0] + s * u[0] * k + u[1] * k * 0.32, p[1] + s * u[1] * k - u[0] * k * 0.32]], w: 0, isi: W.warna, tutup: true, warna: W.warna });
  return [g([a, b], W), uj(a, 1), uj(b, -1)];
}
