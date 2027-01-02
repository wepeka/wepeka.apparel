// Mesin pola kemeja. Dari satu set ukuran jadi: bangun dasar, semua potongan, dan cek panjang jahitan.
import { bezier, panjang, titikDi, balik, cermin, geser, sambung, pantul, potong, campur, cariAkar, jepit, jarak, bulat, kotakBatas } from '../../inti/geo.js';
import { KAMPUH as K, LIPIT, LONGGAR_KEPALA, LEBIH_MANSET, LIPIT_LENGAN } from './spek.js';

const tegak = (a, b) => { const d = jarak(a, b); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };

/** Bangun dasar: garis-garis setengah badan (x mulai dari tengah), dipakai pola, gambar datar, dan 3D. */
export function bangunDasar(m, o) {
  const SP = [m.bahu / 2, m.turunBahu], UAx = m.dada / 2;
  const dx = UAx - SP[0], yA = SP[1] + Math.sqrt(Math.max(16, m.armhole ** 2 - dx ** 2)), UA = [UAx, yA];
  const leher = (nw) => {
    const H = [nw, 0], p = tegak(H, SP), fd = nw + 0.8, bd = 2;
    return {
      H, fd, bd,
      depan: bezier([0, fd], [nw * 0.62, fd], [H[0] + p[0] * fd * 0.45, H[1] + p[1] * fd * 0.45], H),
      belakang: bezier([0, bd], [nw * 0.6, bd], [H[0] + p[0] * 1.1, H[1] + p[1] * 1.1], H),
    };
  };
  const nw = cariAkar((w) => { const l = leher(w); return panjang(l.depan) + panjang(l.belakang) - m.kerah / 2; }, 3.5, Math.min(14, SP[0] - 3));
  const N = leher(nw), p = tegak(N.H, SP), dy = yA - SP[1];
  const ketiak = (masuk, datar) => bezier(SP, [SP[0] + p[0] * dy * 0.5 - masuk, SP[1] + dy * 0.52], [UAx - Math.max(3, dx + datar), yA], UA);
  const armDepan = ketiak(1.6, 3.4), armBelakang = ketiak(0.7, 2.6);
  const naik = o.kelim === 'lengkung' ? 6.5 : 0, yS = m.panjang - naik, HB = [m.bawah / 2, yS];
  const kelim = naik ? bezier([0, m.panjang], [m.bawah * 0.27, m.panjang], [m.bawah * 0.33, yS + 0.4], HB) : [[0, m.panjang], HB];
  const bahu = [N.H, SP];
  // Yoke: garis di belakang, dan bahu depan digeser maju 2.5 cm
  const maju = o.yoke === 'tanpa' ? 0 : 2.5, yokeT = N.bd + m.yoke; // yokeT = tengah belakang, yokeY = di lubang lengan
  const lancip = o.yoke === 'western' ? Math.max(0, Math.min(4.5, yokeT - SP[1] - 1.5)) : 0, yokeY = yokeT - lancip;
  const garisYoke = (x) => yokeY + lancip * Math.max(0, 1 - Math.abs(x) / (m.bahu * 0.25));
  // Lengan
  const pA = panjang(armDepan), pB = panjang(armBelakang), B = m.lenganAtas; // B = setengah lingkar
  const kepala = (c) => ({
    depan: bezier([0, 0], [B * 0.46, 0], [B * 0.56, c * 0.98], [B, c]),
    belakang: bezier([0, 0], [-B * 0.54, 0], [-B * 0.64, c * 0.98], [-B, c]),
  });
  const target = pA + pB + LONGGAR_KEPALA;
  const c = cariAkar((h) => { const k = kepala(h); return panjang(k.depan) + panjang(k.belakang) - target; }, 3, 26);
  const cap = kepala(c), kepalaJadi = panjang(cap.depan) + panjang(cap.belakang);
  const pj = o.lengan === 'panjang', S = pj ? m.lenganPanjang : m.lenganPendek;
  const panjangMansetPola = m.manset + LEBIH_MANSET;
  // Ujung lengan panjang: manset - lebar belahan jadi (2.5 + 1) + kampuh belahan (1.2) + dua lipit
  const ujung = pj ? panjangMansetPola - 2.3 + 2 * LIPIT_LENGAN : 2 * m.bukaan;
  const yL = pj ? S - m.tinggiManset : S;
  return { m, o, yokeT, SP, UA, yA, N, nw, armDepan, armBelakang, kelim, HB, bahu, yokeY, maju, garisYoke, cap, c, B, S, yL, ujung, pj, panjangMansetPola, kepalaJadi, target, pA, pB };
}

/** Kurva atas-bawah kantong: f(x) = panjang di posisi x dari kiri. */
export function dasarKantong(k) {
  const { l, t, bentuk } = k, s = Math.min(2, l / 4), r = Math.min(2.2, l / 4);
  return (x) => {
    const d = Math.min(x, l - x);
    if (bentuk === 'serong') return d < s ? t - (s - d) : t;
    if (bentuk === 'bulat') return d < r ? t - r + Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : t;
    if (bentuk === 'lancip') return t - 1.8 * (1 - d / (l / 2));
    return t;
  };
}
export const tinggiTutup = (k) => jepit(k.t * 0.4, 4, 6);
export function dasarTutup(k) {
  const h = tinggiTutup(k), l = k.l;
  return (x) => k.tutup === 'lancip' ? h - 1.6 * (1 - Math.min(x, l - x) / (l / 2)) : h;
}
export function garisBawah(f, l) { // kanan ke kiri
  const h = []; const n = 60; for (let i = n; i >= 0; i--) h.push([l * i / n, f(l * i / n)]); return h;
}

const sisi = (nama, titik, kampuh, lagi = {}) => ({ nama, titik, kampuh, ...lagi });
const pecahSiku = (nama, g, kampuh) => { // pecah garis patah jadi sisi lurus supaya kampuhnya rapi
  const h = []; let a = 0;
  for (let i = 1; i < g.length - 1; i++) {
    const u = [g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]], v = [g[i + 1][0] - g[i][0], g[i + 1][1] - g[i][1]];
    if (Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > 0.35) { h.push(sisi(nama, g.slice(a, i + 1), kampuh)); a = i; }
  }
  h.push(sisi(nama, g.slice(a), kampuh)); return h;
};

/** Susun semua potongan. kantong = daftar yang posisinya sudah untuk ukuran ini. */
export function susunPola(m, o, kantong = []) {
  const d = bangunDasar(m, o), { SP, UA, yA, N } = d, e = m.plaket / 2, P = [];
  const samping = [UA, d.HB];

  // ---- DEPAN (tampak luar; kiri pemakai = x positif) ----
  let lehD = d.N.depan, armD = d.armDepan, bahuD = d.bahu, strip = null;
  if (d.maju) {
    const t = tegak(N.H, SP), a = [N.H[0] + t[0] * d.maju, N.H[1] + t[1] * d.maju], b = [SP[0] + t[0] * d.maju, SP[1] + t[1] * d.maju];
    const ln = potong(d.N.depan, a, b), ar = potong(d.armDepan, a, b);
    strip = { leher: ln[1], lengan: ar[0] }; lehD = ln[0]; armD = ar[1];
    bahuD = [lehD[lehD.length - 1], armD[0]];
  }
  const faceKiri = o.plaket === 'luar' ? 0 : o.plaket === 'sembunyi' ? m.plaket * 2 : m.plaket + 1;
  const depan = (kiri) => {
    const lipat = kiri ? faceKiri : m.plaket + 1;
    // Lapisan lipat di tengah depan mengikuti bentuk leher yang dicerminkan ke garis lipat
    const atas = [[-e, N.fd], [0, N.fd]];
    const s = [
      sisi('leher', sambung(atas, lehD), K.leher), sisi('bahu', bahuD, K.bahu), sisi('lubang lengan', armD, K.armhole),
      sisi('samping', samping, K.sisi), sisi('kelim', sambung(balik(d.kelim), [[0, m.panjang], [-e, m.panjang]]), o.kelim === 'lengkung' ? 1 : K.kelimBadan, { lipatan: true }),
      sisi('tengah depan', [[-e, m.panjang], [-e, N.fd]], kiri && o.plaket === 'luar' ? 1 : lipat),
    ];
    const garis = [{ t: [[0, N.fd], [0, m.panjang]], gaya: 'tengah', teks: 'Tengah depan' }];
    if (lipat) garis.push({ t: [[-e, N.fd - 1], [-e, m.panjang + 2]], gaya: 'lipat' });
    const lubang = kancingDepan(m, d).filter((k) => !k.kaki).map((k) => ({ x: 0, y: k.y, jenis: kiri ? 'lubang' : 'kancing', tegak: true }));
    const tk = [];
    for (const k of kantong.filter((q) => q.sisi === (kiri ? 'kiri' : 'kanan'))) {
      const f = dasarKantong(k); tk.push({ t: [[k.x, k.y], [k.x + k.l, k.y], ...geser(garisBawah(f, k.l), k.x, k.y), [k.x, k.y]], gaya: 'kantong' });
      if (k.tutup !== 'tanpa') tk.push({ t: [[k.x, k.y - 1.5], [k.x + k.l, k.y - 1.5]], gaya: 'kantong' });
    }
    const q = {
      id: kiri ? 'depan-kiri' : 'depan-kanan', nama: kiri ? 'Depan kiri' : 'Depan kanan', jumlah: 1, bahan: 'utama', sisi: s,
      serat: [[m.dada * 0.19, yA + 6], [m.dada * 0.19, m.panjang - 14]], label: [m.dada * 0.33, yA + (m.panjang - yA) * 0.45],
      garis: garis.concat(tk), lubang: o.plaket === 'luar' && kiri ? [] : lubang,
      takik: [{ sisi: 'lubang lengan', dari: 'akhir', cm: 8 }, { sisi: 'samping', t: 0.5 }, { sisi: 'leher', cm: e }],
      ket: kiri ? (o.plaket === 'luar' ? 'Pasang plaket' : 'Lipat ke dalam') : 'Lipat ke dalam',
    };
    return kiri ? q : cerminPotongan(q);
  };
  P.push(depan(true), depan(false));

  // ---- BELAKANG ----
  const tambah = o.lipit === 'tanpa' ? 0 : LIPIT;
  let atasB, armB = d.armBelakang, ub = null;
  if (o.yoke !== 'tanpa') {
    const garisX = (x) => d.garisYoke(x);
    const ar = potong(d.armBelakang, [0, d.yokeY], [60, d.yokeY]);
    armB = ar[1]; const xe = armB[0][0]; ub = { lengan: ar[0], xe };
    const n = 40; atasB = Array.from({ length: n + 1 }, (_, i) => { const x = xe * i / n; return [x, garisX(x)]; });
  } else atasB = null;
  const xp = o.lipit === 'samping' ? m.bahu * 0.3 : 0; // letak lipit (setengah badan); kain ditambah tepat di situ
  const xs = (g0) => { if (!tambah) return g0; const g = [], maju2 = g0[0][0] <= g0[g0.length - 1][0], t = maju2 ? g0 : balik(g0);
    t.forEach((q, i) => { const p = t[i - 1]; if (!i && q[0] >= xp && q[0] < xp + 1e-6) g.push([q[0], q[1]]); if (p && p[0] < xp && q[0] >= xp) { const c = campur(p, q, (xp - p[0]) / (q[0] - p[0])); g.push(c, [c[0] + tambah, c[1]]); } if (!(p && p[0] < xp && Math.abs(q[0] - xp) < 1e-9)) g.push([q[0] + (q[0] >= xp ? tambah : 0), q[1]]); });
    return maju2 ? g : balik(g); };
  const kananB = (() => {
    const s = [];
    if (atasB) s.push(['yoke', xs(atasB), K.yoke]);
    else s.push(['leher', xs(N.belakang), K.leher], ['bahu', xs(d.bahu), K.bahu]);
    s.push(['lubang lengan', xs(armB), K.armhole], ['samping', xs(samping), K.sisi]);
    s.push(['kelim', xs(balik(d.kelim)), o.kelim === 'lengkung' ? 1 : K.kelimBadan]);
    return s;
  })();
  const sB = [];
  const kiriB = kananB.slice().reverse().map(([n, g, k]) => [n, balik(cermin(g)), k]);
  // gabung kanan + kiri: kanan searah jarum jam mulai tengah atas; kelim dan sisi atas disatukan
  const kk = kananB.map((a) => a.slice());
  const akhir = kk.pop(), awalKiri = kiriB.shift();
  const gabKelim = ['kelim', sambung(akhir[1], awalKiri[1]), akhir[2]];
  const awal = kk.shift(), akhirKiri = kiriB.pop();
  const gabAtas = [awal[0], sambung(akhirKiri[1], awal[1]), awal[2]];
  for (const [n, g, k] of [gabAtas, ...kk, gabKelim, ...kiriB]) sB.push(sisi(n, g, k, n === 'kelim' ? { lipatan: true } : {}));
  const y0B = atasB ? atasB[0][1] : N.bd, gB = [];
  if (o.lipit === 'kotak') gB.push({ t: [[-LIPIT, y0B], [-LIPIT, y0B + 7]], gaya: 'lipit' }, { t: [[LIPIT, y0B], [LIPIT, y0B + 7]], gaya: 'lipit' });
  if (o.lipit === 'samping') for (const s of [-1, 1]) { const x = s * xp, ya = o.yoke === 'tanpa' ? SP[1] * (xp - N.H[0]) / (SP[0] - N.H[0]) : d.garisYoke(x); for (const q of [0, LIPIT]) gB.push({ t: [[x + s * q, ya], [x + s * q, ya + 7]], gaya: 'lipit' }); }
  P.push({
    id: 'belakang', nama: 'Belakang', jumlah: 1, bahan: 'utama', sisi: sB, serat: [[0, yA + 6], [0, m.panjang - 14]], label: [m.dada * 0.18, yA + (m.panjang - yA) * 0.45],
    garis: gB, lubang: [], takik: [{ sisi: 'lubang lengan', dari: 'akhir', cm: 7 }, { sisi: 'lubang lengan', dari: 'akhir', cm: 8 }, { sisi: 'samping', t: 0.5 }, { sisi: atasB ? 'yoke' : 'leher', t: 0.5 }],
    ket: o.lipit === 'kotak' ? `Lipit tengah ${2 * LIPIT} cm` : o.lipit === 'samping' ? `Dua lipit, masing-masing ${LIPIT} cm` : '',
  });

  // ---- YOKE ----
  if (ub) {
    const pr = (g) => g.map((q) => pantul(q, N.H, SP));
    const lh = pr(strip.leher), ln = pr(strip.lengan); // lh: dari garis depan ke titik leher, ln: ujung bahu ke garis depan
    const kn = [
      ['leher', sambung(N.belakang, balik(lh)), K.leher], ['bahu depan', [lh[0], ln[ln.length - 1]], K.yoke],
      ['lubang lengan', sambung(balik(ln), ub.lengan), K.armhole], ['yoke', balik(atasB), K.yoke],
    ];
    const s = [sisi('leher', sambung(balik(cermin(kn[0][1])), kn[0][1]), K.leher), sisi('bahu depan', kn[1][1], K.yoke), sisi('lubang lengan', kn[2][1], K.armhole),
      sisi('yoke', sambung(kn[3][1], balik(cermin(kn[3][1]))), K.yoke), sisi('lubang lengan', balik(cermin(kn[2][1])), K.armhole), sisi('bahu depan', balik(cermin(kn[1][1])), K.yoke)];
    P.push({ id: 'yoke', nama: 'Yoke', jumlah: 2, bahan: 'utama', sisi: s, serat: [[7, d.yokeY - 2], [14, d.yokeY - 2]], label: [0, d.yokeY - 4.4], garis: [], lubang: [], takik: [{ sisi: 'yoke', t: 0.5 }, { sisi: 'leher', t: 0.5 }, { sisi: 'lubang lengan', cm: panjang(ln) }], ket: 'Luar dan dalam', datar: true });
  }

  // ---- LENGAN ----
  const u = d.ujung / 2, bawahL = [[u, d.yL], [-u, d.yL]];
  const sL = [sisi('kepala lengan', sambung(balik(d.cap.belakang), d.cap.depan), K.armhole), sisi('samping lengan', [[d.B, d.c], [u, d.yL]], K.sisi),
    sisi('ujung lengan', bawahL, d.pj ? K.manset : K.kelimLengan, d.pj ? {} : { lipatan: true }), sisi('samping lengan', [[-u, d.yL], [-d.B, d.c]], K.sisi)];
  const gL = [];
  const xBelahan = -u / 2;
  if (d.pj) {
    gL.push({ t: [[xBelahan, d.yL], [xBelahan, d.yL - 13]], gaya: 'potong', teks: 'Belahan' });
    for (const q of [0, 1, 2]) gL.push({ t: [[xBelahan + 4 + q * LIPIT_LENGAN, d.yL], [xBelahan + 4 + q * LIPIT_LENGAN, d.yL - 4]], gaya: 'lipit' });
  }
  const lengan = {
    id: 'lengan', nama: 'Lengan', jumlah: 2, bahan: 'utama', sisi: sL, serat: [[0, d.c * 0.55], [0, d.yL - 4]], label: [d.B * 0.42, d.c + (d.yL - d.c) * 0.45], garis: gL, lubang: [],
    takik: [{ sisi: 'kepala lengan', cm: panjang(d.cap.belakang) }, { sisi: 'kepala lengan', dari: 'akhir', cm: 8 }, { sisi: 'kepala lengan', cm: 7 }, { sisi: 'kepala lengan', cm: 8 }], ket: 'Sepasang, satu dibalik',
  };
  P.push(lengan);

  if (d.pj) {
    const w = d.panjangMansetPola, h = m.tinggiManset, q = Math.min(1.8, h / 3);
    let baw = [[w, 0], [w, h], [0, h], [0, 0]];
    if (o.manset === 'serong') baw = [[w, 0], [w, h - q], [w - q, h], [q, h], [0, h - q], [0, 0]];
    if (o.manset === 'bulat') baw = sambung([[w, 0], [w, h - q]], bezier([w, h - q], [w, h - q * 0.45], [w - q * 0.45, h], [w - q, h], 12), [[w - q, h], [q, h]], bezier([q, h], [q * 0.45, h], [0, h - q * 0.45], [0, h - q], 12), [[0, h - q], [0, 0]]);
    P.push({ id: 'manset', nama: 'Manset', jumlah: 4, bahan: 'utama', keras: 2, sisi: [sisi('atas', [[0, 0], [w, 0]], K.manset), ...pecahSiku('luar', baw, K.manset)], serat: [[w * 0.2, h * 0.75], [w * 0.8, h * 0.75]], label: [w / 2, h * 0.4], garis: [], lubang: [{ x: LEBIH_MANSET / 2, y: h / 2, jenis: 'lubang' }, { x: w - LEBIH_MANSET / 2, y: h / 2, jenis: 'kancing' }], takik: [], datar: true });
    const bl = [[0, 0], [2.5, 0], [2.5, 14], [1.25, 15.2], [0, 14], [0, 0]];
    P.push({ id: 'belahan-atas', nama: 'Belahan lengan atas', jumlah: 2, bahan: 'utama', sisi: [sisi('atas', [[0, 0], [5, 0]], 1), sisi('tepi', [[5, 0], [5, 14]], 0.6), ...pecahSiku('ujung', [[5, 14], [3.75, 15.2], [2.5, 14], [0, 14]], 0.6), sisi('tepi', [[0, 14], [0, 0]], 0.6)], serat: [[0.7, 2], [0.7, 12]], label: [1.9, 7], garis: [{ t: [[2.5, 0], [2.5, 14]], gaya: 'lipat' }], lubang: [{ x: 3.75, y: 7, jenis: 'lubang', tegak: true }], takik: [], ket: 'Jadi 2,5 cm' });
    P.push({ id: 'belahan-bawah', nama: 'Belahan lengan bawah', jumlah: 2, bahan: 'utama', sisi: kotak(2, 13, [1, 0.6, 1, 0.6]), serat: [[0.5, 2], [0.5, 11]], label: [1.65, 6.5], garis: [{ t: [[1, 0], [1, 13]], gaya: 'lipat' }], lubang: [], takik: [], ket: 'Jadi 1 cm' });
  }

  // ---- KERAH ----
  const kr = polaKerah(m, o, d); P.push(...kr.potongan);

  // ---- PLAKET ----
  const tp = m.panjang - N.fd, btn = kancingDepan(m, d).filter((k) => !k.kaki);
  if (o.plaket === 'luar') P.push({ id: 'plaket', nama: 'Plaket depan', jumlah: 1, bahan: 'utama', keras: 1, sisi: kotak(m.plaket, tp, [K.leher, 1, K.kelimBadan, 1]), serat: [[m.plaket * 0.28, 8], [m.plaket * 0.28, tp - 8]], label: [m.plaket / 2, tp * 0.52], garis: [], lubang: btn.map((k) => ({ x: m.plaket / 2, y: k.y - N.fd, jenis: 'lubang', tegak: true })), takik: [], ket: 'Depan kiri' });
  if (o.plaket === 'sembunyi') P.push({ id: 'plaket-dalam', nama: 'Plaket dalam', jumlah: 1, bahan: 'utama', keras: 1, sisi: kotak(m.plaket * 2, tp, [K.leher, 1, K.kelimBadan, 1]), serat: [[m.plaket * 0.5, 8], [m.plaket * 0.5, tp - 8]], label: [m.plaket, tp * 0.52], garis: [{ t: [[m.plaket, 0], [m.plaket, tp]], gaya: 'lipat' }], lubang: btn.map((k) => ({ x: m.plaket * 1.5, y: k.y - N.fd, jenis: 'lubang', tegak: true })), takik: [], ket: 'Depan kiri, kancing tertutup' });

  // ---- KANTONG ---- (yang ukurannya sama digabung)
  const grup = new Map();
  for (const k of kantong) { const id = [k.l, k.t, k.bentuk, k.tutup].join(); grup.has(id) ? grup.get(id).n++ : grup.set(id, { k, n: 1 }); }
  let no = 0; const huruf = grup.size > 1;
  for (const { k, n } of grup.values()) {
    const nm = huruf ? ' ' + String.fromCharCode(65 + no) : ''; no++;
    P.push({ id: 'kantong' + nm.trim(), nama: 'Kantong' + nm, jumlah: n, bahan: 'utama', sisi: [sisi('atas', [[0, 0], [k.l, 0]], K.atasKantong, { lipatan: true }), sisi('tepi', [[k.l, 0], [k.l, dasarKantong(k)(k.l)]], K.kantong), ...pecahSiku('bawah', garisBawah(dasarKantong(k), k.l), K.kantong), sisi('tepi', [[0, dasarKantong(k)(0)], [0, 0]], K.kantong)], serat: [[k.l * 0.25, 2.5], [k.l * 0.25, k.t - 3]], label: [k.l * 0.55, k.t * 0.5], garis: [], lubang: k.tutup === 'tanpa' ? [] : [{ x: k.l / 2, y: tinggiTutup(k) - 1.5 - 1.5, jenis: 'kancing' }], takik: [], ket: 'Atas dilipat 3 cm' });
    if (k.tutup !== 'tanpa') { const f = dasarTutup(k); P.push({ id: 'tutup' + nm.trim(), nama: 'Tutup kantong' + nm, jumlah: n * 2, bahan: 'utama', keras: n, sisi: [sisi('atas', [[0, 0], [k.l, 0]], K.kantong), sisi('tepi', [[k.l, 0], [k.l, f(k.l)]], K.kantong), ...pecahSiku('bawah', garisBawah(f, k.l), K.kantong), sisi('tepi', [[0, f(0)], [0, 0]], K.kantong)], serat: [[k.l * 0.2, 1], [k.l * 0.2, f(0) - 1]], label: [k.l * 0.56, 1.9], garis: [], lubang: [{ x: k.l / 2, y: tinggiTutup(k) - 1.5, jenis: 'lubang', tegak: true }], takik: [] }); }
  }

  // Diukur dari potongan yang benar-benar dicetak, bukan dari rumusnya
  const ukur = (id, nama) => P.find((q) => q.id === id).sisi.filter((s) => s.nama === nama).reduce((n, s) => n + panjang(s.titik), 0);
  const ada = o.yoke !== 'tanpa';
  const leherJadi = ukur('depan-kiri', 'leher') + ukur('depan-kanan', 'leher') + (ada ? ukur('yoke', 'leher') : ukur('belakang', 'leher') - (o.lipit === 'kotak' ? 2 * tambah : 0));
  const lubangLengan = ukur('depan-kiri', 'lubang lengan') + (ukur('belakang', 'lubang lengan') + (ada ? ukur('yoke', 'lubang lengan') : 0)) / 2;
  const cek = [
    { nama: 'Leher badan dan kaki kerah', a: leherJadi, b: ukur('kaki-kerah', 'leher') },
    { nama: 'Kepala lengan dan lubang lengan', a: ukur('lengan', 'kepala lengan') - LONGGAR_KEPALA, b: lubangLengan, ket: `di luar longgar ${String(LONGGAR_KEPALA).replace('.', ',')} cm` },
    { nama: 'Samping depan dan belakang', a: ukur('depan-kiri', 'samping'), b: ukur('belakang', 'samping') / 2 },
  ];
  if (ub) {
    const yk = P.find((q) => q.id === 'yoke'), bl = P.find((q) => q.id === 'belakang');
    const lb = panjang(bl.sisi.find((s) => s.nama === 'yoke').titik) - 2 * tambah;
    cek.push({ nama: 'Yoke dan badan belakang', a: panjang(yk.sisi.find((s) => s.nama === 'yoke').titik), b: lb, ket: tambah ? 'lipit tertutup' : '' });
    cek.push({ nama: 'Yoke dan bahu depan', a: panjang(yk.sisi.find((s) => s.nama === 'bahu depan').titik), b: panjang(bahuD) });
  }
  if (d.pj) cek.push({ nama: 'Ujung lengan dan manset', a: d.ujung - 2 * LIPIT_LENGAN + 2.3, b: d.panjangMansetPola, ket: 'lipit dan belahan terpasang' });
  for (const c of cek) c.cocok = Math.abs(c.a - c.b) < 0.15;
  const awas = [];
  if (m.dada < m.bahu) awas.push('Lebar dada lebih kecil dari lebar bahu.');
  if (d.yokeY < SP[1] + 0.8) awas.push('Yoke terlalu pendek untuk turun bahu ini.');
  if (Math.abs(d.kepalaJadi - d.target) > 0.15) awas.push('Lengan atas dan lubang lengan tidak ketemu. Ubah salah satunya.');
  if (d.c > 19) awas.push('Lengan atas terlalu sempit untuk lubang lengan ini.');
  if (d.ujung > 2 * m.lenganAtas) awas.push('Ujung lengan lebih lebar dari lengan atas.');
  if (d.S < d.c + 5) awas.push('Lengan terlalu pendek.');
  for (const k of kantong) { if (k.x < e - 0.01) awas.push('Kantong menumpuk plaket.'); if (k.x + k.l > m.dada / 2 || k.y + k.t > m.panjang - 3) awas.push('Kantong keluar dari badan depan.'); }
  return { potongan: P, dasar: d, cek, awas: [...new Set(awas)] };
}

const kotak = (w, h, k) => [sisi('atas', [[0, 0], [w, 0]], k[0]), sisi('kanan', [[w, 0], [w, h]], k[1]), sisi('bawah', [[w, h], [0, h]], k[2]), sisi('kiri', [[0, h], [0, 0]], k[3])];

function cerminPotongan(q) {
  const cx = ([x, y]) => [-x, y];
  return { ...q, sisi: q.sisi.slice().reverse().map((s) => ({ ...s, titik: balik(cermin(s.titik)) })), serat: q.serat.map(cx), label: cx(q.label), garis: q.garis.map((g) => ({ ...g, t: g.t.map(cx) })), lubang: q.lubang.map((l) => ({ ...l, x: -l.x })),
    takik: q.takik.map((t) => t.t != null ? t : { ...t, dari: t.dari === 'akhir' ? 'awal' : 'akhir' }) };
}

/** Kaki kerah (melengkung ke atas di ujung) + daun kerah. Panjang bawah kaki = leher badan + plaket. */
export function polaKerah(m, o, d) {
  const L = m.kerah + m.plaket, h = m.kakiKerah, naik = o.kerah === 'shanghai' ? 1.8 : 1.2;
  const kurva = (l) => Array.from({ length: 61 }, (_, i) => { const x = -l + 2 * l * i / 60; return [x, -naik * (x / l) ** 2]; });
  const half = cariAkar((l) => panjang(kurva(l)) - L, L * 0.4, L * 0.51), bw = kurva(half);
  const y = (x) => -naik * (x / half) ** 2, e = m.plaket / 2, xT = half - e;
  const atasTengah = Array.from({ length: 61 }, (_, i) => { const x = -xT + 2 * xT * i / 60; return [x, y(x) - h]; });
  const A = atasTengah[60], B = bw[60];
  const ujungKanan = bezier(A, [half - e * 0.35, A[1] - 0.05], [half + 0.05, B[1] - h * 0.62], B, 16);
  const s = [sisi('atas', atasTengah, K.kerah), sisi('ujung', ujungKanan, K.kerah), sisi('leher', balik(bw), K.leher), sisi('ujung', balik(cermin(ujungKanan)), K.kerah)];
  const ms = o.kerah === 'shanghai' ? 'Kerah shanghai' : 'Kaki kerah';
  const potongan = [{ id: 'kaki-kerah', nama: ms, jumlah: 2, bahan: 'utama', keras: 1, sisi: s, serat: [[-9, -h * 0.28], [9, -h * 0.28]], label: [0, -h * 0.62], garis: [], lubang: [{ x: xT, y: y(xT) - h * 0.5, jenis: 'lubang' }, { x: -xT, y: y(xT) - h * 0.5, jenis: 'kancing' }], takik: [{ sisi: 'leher', t: 0.5 }, { sisi: 'leher', cm: e }, { sisi: 'leher', dari: 'akhir', cm: e }], datar: true }];
  if (o.kerah !== 'shanghai') {
    const pas = panjang(atasTengah), l2 = pas / 2, H = m.daunKerah, pl = m.ujungKerah;
    const dx = o.kerah === 'lebar' ? 0.3 : o.kerah === 'kancing' ? 1.8 : 2.4, ty = Math.sqrt(Math.max(1, pl * pl - dx * dx));
    const T = [l2 + dx, ty];
    const luar = bezier([0, H], [l2 * 0.5, H], [l2 * 0.72, H + (ty - H) * 0.25], T, 30);
    potongan.push({ id: 'daun-kerah', nama: 'Daun kerah', jumlah: 2, bahan: 'utama', keras: 1, sisi: [sisi('kaki', [[-l2, 0], [l2, 0]], K.kerah), sisi('ujung', [[l2, 0], T], K.kerah), sisi('luar', sambung(balik(luar), cermin(luar)), K.kerah), sisi('ujung', [[-T[0], ty], [-l2, 0]], K.kerah)], serat: [[-9, H * 0.72], [9, H * 0.72]], label: [0, H * 0.36], garis: [], lubang: o.kerah === 'kancing' ? [{ x: T[0] - 1.4, y: ty - 1.7, jenis: 'lubang' }, { x: -T[0] + 1.4, y: ty - 1.7, jenis: 'lubang' }] : [], takik: [{ sisi: 'kaki', t: 0.5 }], datar: true });
  }
  return { potongan, bawahKaki: panjang(bw) };
}

/** Kancing depan: satu di kaki kerah, sisanya rata sampai bawah. */
export function kancingDepan(m, d) {
  const y0 = d.N.fd + 6, bawah = m.panjang - (d.o.kelim === 'lengkung' ? 16 : 13), n = Math.max(4, Math.round((bawah - y0) / 9.2) + 1);
  return [{ y: d.N.fd - m.kakiKerah / 2, kaki: true }, ...Array.from({ length: n }, (_, i) => ({ y: bulat(y0 + (bawah - y0) * i / (n - 1), 1) }))];
}

/** Titik takik: posisi + arah keluar. */
export function titikTakik(pot) {
  const h = [];
  for (const t of pot.takik) for (const s of pot.sisi.filter((q) => q.nama === t.sisi)) {
    const L = panjang(s.titik); let f = t.t != null ? t.t : t.cm / L;
    if (t.dari === 'akhir') f = 1 - f;
    // sisi kedua dengan nama sama adalah cermin: arahnya terbalik
    if (t.t == null && pot.sisi.filter((q) => q.nama === t.sisi).indexOf(s) === 1) f = 1 - f;
    if (f < 0 || f > 1) continue;
    const p = titikDi(s.titik, f), a = titikDi(s.titik, Math.max(0, f - 0.004)), b = titikDi(s.titik, Math.min(1, f + 0.004)), k = jarak(a, b) || 1;
    h.push({ p, n: [(b[1] - a[1]) / k, -(b[0] - a[0]) / k], k: s.kampuh });
  }
  return h;
}
export const batasPotongan = (pot, pg) => kotakBatas([pg]);
