// Bahan kain: tekstur anyaman dibuat sendiri lewat kanvas (tanpa aset luar). UV = cm di pola.
import * as THREE from 'three';

export const KAIN = {
  drill: { nama: 'Drill', isi: 'Katun twill', gsm: 240, kaku: 1.3, anyam: 'twill', ubin: 2.4, benang: 32, kasar: 0.86, timbul: 0.9 },
  kanvas: { nama: 'Kanvas', isi: 'Katun kanvas', gsm: 280, kaku: 1.7, anyam: 'polos', ubin: 2.4, benang: 24, kasar: 0.92, timbul: 0.75 },
  denim: { nama: 'Denim', isi: 'Katun denim', gsm: 270, kaku: 1.5, anyam: 'twill', ubin: 2.4, benang: 28, kasar: 0.9, timbul: 0.7, belang: 0.32 },
  oxford: { nama: 'Oxford', isi: 'Katun oxford', gsm: 160, kaku: 0.95, anyam: 'keranjang', ubin: 2.4, benang: 32, kasar: 0.84, timbul: 0.6, belang: 0.12 },
  poplin: { nama: 'Poplin', isi: 'Katun poplin', gsm: 120, kaku: 0.7, anyam: 'polos', ubin: 2, benang: 48, kasar: 0.78, timbul: 0.25 },
  linen: { nama: 'Linen', isi: 'Linen', gsm: 170, kaku: 0.9, anyam: 'polos', ubin: 3, benang: 30, kasar: 0.93, timbul: 0.7, belang: 0.14, acak: 0.6 },
  flanel: { nama: 'Flanel', isi: 'Katun flanel', gsm: 180, kaku: 0.8, anyam: 'twill', ubin: 3, benang: 30, kasar: 0.98, timbul: 0.3, bulu: 0.6 },
  ripstop: { nama: 'Ripstop', isi: 'Katun ripstop', gsm: 200, kaku: 1.2, anyam: 'ripstop', ubin: 2.4, benang: 32, kasar: 0.82, timbul: 0.5 },
};
export const MOTIF = [['polos', 'Polos'], ['garis', 'Garis'], ['kotak', 'Kotak']];

const simpan = new Map();
const kanvas = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

function anyaman(id) {
  if (simpan.has(id)) return simpan.get(id);
  const k = KAIN[id], n = 512, N = k.benang, h = new Float32Array(n * n), alb = kanvas(n), ax = alb.getContext('2d'), img = ax.createImageData(n, n), r = rng(11);
  const tw = Array.from({ length: N * 2 }, () => 1 - (k.acak || 0.25) * r() * 0.6), px = n / N;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = Math.floor(x / px) % N, j = Math.floor(y / px) % N, fx = x / px % 1 - 0.5, fy = y / px % 1 - 0.5;
    let atas = k.anyam === 'twill' ? (i + j) % 4 < 2 + (id === 'denim' ? 1 : 0) : k.anyam === 'keranjang' ? ((i >> 1) + (j >> 1)) % 2 === 0 : (i + j) % 2 === 0;
    let t = atas ? Math.cos(fx * Math.PI) * (0.75 + 0.25 * Math.cos(fy * Math.PI)) * tw[i] : 0.82 * Math.cos(fy * Math.PI) * (0.75 + 0.25 * Math.cos(fx * Math.PI)) * tw[N + j];
    if (k.anyam === 'ripstop' && (i % 8 === 0 || j % 8 === 0)) t *= 1.7;
    h[y * n + x] = t; const q = (y * n + x) * 4;
    let v = 232 + t * 22; if (k.belang && !atas) v = 255; if (k.belang && atas) v = 255 * (1 - k.belang) * (0.92 + 0.08 * tw[i]);
    v *= 0.97 + 0.03 * r(); img.data[q] = img.data[q + 1] = img.data[q + 2] = Math.min(255, v); img.data[q + 3] = 255;
  }
  ax.putImageData(img, 0, 0);
  const nc = kanvas(n), nx = nc.getContext('2d'), ni = nx.createImageData(n, n), g = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (g(x - 1, y) - g(x + 1, y)) * 1.6, b = (g(x, y - 1) - g(x, y + 1)) * 1.6, l = Math.hypot(a, b, 1), q = (y * n + x) * 4; ni.data[q] = 127.5 + 127.5 * a / l; ni.data[q + 1] = 127.5 - 127.5 * b / l; ni.data[q + 2] = 127.5 + 127.5 / l; ni.data[q + 3] = 255; }
  nx.putImageData(ni, 0, 0);
  const H = { alb, normal: nc }; simpan.set(id, H); return H;
}
const tekstur = (c, ubin, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / ubin, 1 / ubin); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

export function buatBahan({ kain = 'drill', warna = '#1f2536', motif = 'polos', warna2 = '#c9cdd6' }) {
  const k = KAIN[kain], a = anyaman(kain);
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: k.kasar, metalness: 0, sheen: k.bulu || 0.18, sheenRoughness: 0.7, sheenColor: new THREE.Color(warna).lerp(new THREE.Color('#fff'), 0.35), vertexColors: true });
  if (motif === 'polos') { m.color.set(warna); m.map = tekstur(a.alb, k.ubin, true); }
  else {
    const T = 6, n = 768, c = kanvas(n), x = c.getContext('2d'); x.fillStyle = warna; x.fillRect(0, 0, n, n); x.fillStyle = warna2;
    if (motif === 'garis') for (let i = 0; i < 4; i++) x.fillRect(i * n / 4 + n / 10, 0, n / 34, n);
    else { x.globalAlpha = 0.42; x.fillRect(0, 0, n * 0.36, n); x.fillRect(0, 0, n, n * 0.36); x.globalAlpha = 0.85; x.fillRect(n * 0.66, 0, n * 0.03, n); x.fillRect(0, n * 0.66, n, n * 0.03); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'multiply'; const s = n / T * k.ubin; for (let i = 0; i < T / k.ubin; i++) for (let j = 0; j < T / k.ubin; j++) x.drawImage(a.alb, i * s, j * s, s, s);
    m.map = tekstur(c, T, true);
  }
  m.normalMap = tekstur(a.normal, k.ubin); m.normalScale.set(k.timbul, k.timbul); return m;
}
