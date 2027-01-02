// Kemeja dan work shirt 3D untuk studio di halaman depan.
// Mesin bajunya (pola, kain jatuh, jahitan, kantong) disalin apa adanya dari Studio Wepeka Apparel: folder baju/ dan inti/.
// Berkas ini hanya panggungnya: kamera, cahaya, garis ukur, dan desain yang ditempel.
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { buatBahan, KAIN, MOTIF } from './inti/bahan.js';
import { kemeja as MODUL, workshirt, kemejaBiasa } from './baju/kemeja/index.js';
import { Kaos3D, susunKain as susunKaos, ukuranKaos, AWAL_KAOS, OPSI as OPSI_KAOS } from './baju/kaos.js';
import { ORANG, naik, pesanOrang, posisiLengan, lengan as lenganOrang } from './orang.js';

// kain rajut untuk kaos yang dipakai manekin. Tidak ikut muncul di daftar kain kemeja.
Object.defineProperty(KAIN, 'jersey', { enumerable: false, value: { nama: 'Cotton combed', isi: 'Katun rajut', gsm: 180, kaku: .6, anyam: 'polos', ubin: 1.5, benang: 48, kasar: .95, timbul: .2 } });
export { KAIN, MOTIF, MODUL, ORANG };
export { ukuranKaos, OPSI_KAOS };
export const AWAL = { kemeja: kemejaBiasa.awal, workshirt: workshirt.awal };

const FOV = 26, V = new THREE.Vector3(), BAGIAN = ['kerah', 'yoke', 'plaket', 'kantong', 'lengan', 'manset'];
const SUDUT = 72; // banyaknya arah untuk mencatat tinggi ujung bawah baju
/** Jarak dari bahu sepanjang lengan manekin. */
const posisiDi = (q, L, p) => { const e = p.map((v, i) => v - q.S[i]), t = e[0] * q.c[0] + e[1] * q.c[1] + e[2] * q.c[2]; if (t > 0) return L.atas + t; const f = p.map((v, i) => v - q.A[i]); return f[0] * q.a[0] + f[1] * q.a[1] + f[2] * q.a[2]; };
const campur = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const terang = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };

export class Baju3D {
  /** cv = kanvas selebar bagian studio. label = gambar untuk label leher. kabar(sibuk) dipanggil saat kain dihitung. */
  constructor(cv, { label, kabar } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .93;
    const a = this.adegan = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); a.environment = pm.fromScene(new RoomEnvironment(), .03).texture; a.environmentIntensity = .72; pm.dispose();
    this.kam = new THREE.PerspectiveCamera(FOV, 1, 10, 3000);
    // cahaya datang dari kanan atas, sama dengan kaos yang digantung
    const u = this.utama = new THREE.DirectionalLight('#fff8ef', 2.9); u.position.set(105, 78, 150); u.castShadow = true; u.shadow.mapSize.set(2048, 2048);
    Object.assign(u.shadow.camera, { left: -105, right: 105, top: 90, bottom: -110, near: 20, far: 460 }); u.shadow.bias = -.0012; u.shadow.normalBias = .6; u.target.position.set(0, -36, 0);
    const b = new THREE.DirectionalLight('#eaf0ff', .9); b.position.set(-120, 10, 90); a.add(u, u.target, b); this.isiCahaya = b;
    this.putar = new THREE.Group(); this.isi = new THREE.Group(); this.manekin = new THREE.Group(); this.sablon = new THREE.Group(); this.model = { kemeja: new MODUL.Model3D(), kaos: null }; this.K = this.model.kemeja; this.isi.add(this.K.grup, this.sablon); this.putar.add(this.isi, this.manekin); a.add(this.putar); this.orang = null; this.badan = new Map(); this.batasOrang = { uPudar: { value: -90 }, uDy: { value: 0 }, uSkala: { value: 1 }, uLengan: { value: 0 }, uZ: { value: 0 }, uHem: { value: new Array(SUDUT).fill(-70) }, uLeher: { value: new Array(SUDUT).fill(8) } };
    this.kabar = kabar || (() => {}); this.labelGambar = label; this.sudut = this.tuju = 0; this.px = 0; this.desain = { depan: null, belakang: null }; this.tekstur = new Map(); this.sinar = new THREE.Raycaster(); this.kotak = new THREE.Box3(); this.L = { w: 1, h: 1, x: 0, y: 0, sw: 1, sh: 1 }; this.siapan = new Map(); this.batas = 2; this.kotor = true;
  }

  /** '' = digantung di dinding merah. 'putih' atau 'hitam' = ruang studio: lampunya dari atas, di ruang hitam cahaya sekitarnya lebih redup. */
  ruang(r) { this.suasana = r; const h = r === 'hitam', u = this.utama; this.adegan.environmentIntensity = h ? .42 : .72; u.intensity = h ? 3.7 : r ? 3.1 : 2.9; u.position.set(...(r ? [34, 150, 132] : [105, 78, 150])); this.isiCahaya.intensity = h ? .5 : .9; this.kotor = true; }

  // ================= ukuran layar =================
  /** w,h = kanvas; x = tengah panggung, y = atas panggung; sw,sh = lebar dan tinggi panggung (piksel CSS). */
  tata(L) { this.L = L; const d = Math.min(this.batas, devicePixelRatio || 1); this.r.setPixelRatio(d); this.r.setSize(L.w, L.h, false); this.px = 0; this.kotor = true; }
  pas(L = this.L) { const k = this.kotak, t = k.max.y - k.min.y, l = Math.max(-k.min.x, k.max.x) * 2; return Math.min((L.sh - 8 - (L.kait || 0)) / (t + 3), L.sw * (this.longgar || 1.03) / l); }
  bidik(L = this.L, px = this.px, kam = this.kam) {
    const k = this.kotak, yt = (k.max.y + k.min.y) / 2, jarak = L.h / px / 2 / Math.tan(FOV * Math.PI / 360); kam.aspect = L.w / L.h; kam.position.set(0, yt + jarak * .045, jarak); kam.lookAt(0, yt, 0);
    kam.setViewOffset(L.w, L.h, L.w / 2 - L.x, L.h / 2 - (L.y + (L.kait || 0) + (k.max.y - yt) * px), L.w, L.h); kam.updateMatrixWorld();
  }

  // ================= baju =================
  async pakai(d) { // d = { tipe, opsi, m, kain, motif, warna, warna2, bagian, kancing, kantong }
    if (d.orang) return this.kenakan(d); this.batal(); const id = `${d.tipe}-${d.opsi.lengan}`; this.d = d;
    const siap = await this.ambilSiap(id);
    if (this.d !== d) return; this.orang = null; this.gantiModel(); this.bahanBaru();
    // kain yang sudah jatuh untuk ukuran L dipakai sebagai awal, jadi bajunya langsung tampil
    this.kunci = id; const L = AWAL[d.tipe]().tabel.L, k = MODUL.susunKain(L, d.opsi, KAIN[d.kain].kaku); this.kerja?.terminate(); this.kerja = null; this.nomor = (this.nomor || 0) + 1; this.kain = k; this.pos = siap && siap.length === k.pos.length ? siap : k.pos; this.m = { ...L }; this.oBangun = { ...d.opsi }; this.bangun(); this.px = 0;
    if (JSON.stringify(L) !== JSON.stringify(d.m) || JSON.stringify(AWAL[d.tipe]().opsi) !== JSON.stringify({ ...d.opsi, lengan: AWAL[d.tipe]().opsi.lengan }) || siap !== this.pos) this.jatuhkan(); else this.kabar(false);
  }
  /** Baju dipakaikan ke manekin. Hitungannya selesai dulu, baru tampilannya diganti sekaligus. */
  async kenakan(d) {
    this.batal(); const t = this.tiket; await this.muatOrang(d.orang); if (t !== this.tiket) return; const k = this.susun(d), pos = this.awal(d) && await this.ambilSiap(`${d.tipe}-${d.orang}`, k.pos.length) || t === this.tiket && await this.hitung(k, d, false); if (t !== this.tiket || !pos) return;
    this.kerja?.terminate(); this.kerja = null; clearTimeout(this.tunda); this.nomor = (this.nomor || 0) + 1; this.d = d; this.orang = d.orang; this.gantiModel(); this.bahanBaru(); this.kain = k; this.pos = pos; this.m = { ...d.m }; this.oBangun = { ...d.opsi }; this.bangun(); this.px = 0; this.kabar(false);
  }
  /** Ukuran, model, dan kain masih seperti awal: posisi kainnya tinggal diambil. */
  awal(d) { const s = JSON.stringify; if (d.tipe === 'kaos') return s(d.m) === s(ukuranKaos(AWAL_KAOS.m)) && d.kaku === AWAL_KAOS.kaku; const a = AWAL[d.tipe](); return s(d.m) === s(a.tabel.L) && s(d.opsi) === s(a.opsi) && d.kain === a.bahan.kain; }
  async ambilSiap(id, n) { if (!this.siapan.has(id)) { const r = await fetch(new URL(`./siap/${id}.bin`, import.meta.url)).catch(() => null); if (!r || !r.ok) return null; this.siapan.set(id, Float32Array.from(new Int16Array(await r.arrayBuffer()), (v) => v / 200)); } const p = this.siapan.get(id); return !n || p.length === n ? p : null; }
  batal() { this.tiket = (this.tiket || 0) + 1; this.kerjaOrang?.terminate(); this.kerjaOrang = null; }
  kaku(d) { return d.kaku ?? KAIN[d.kain].kaku; }
  susun(d) { return (d.tipe === 'kaos' ? susunKaos : MODUL.susunKain)(d.m, d.opsi, this.kaku(d)); }
  gantiModel() { const n = this.d.tipe === 'kaos' ? 'kaos' : 'kemeja', K = this.model[n] ||= new Kaos3D(); if (K === this.K) return; this.isi.remove(this.K.grup); this.K = K; this.isi.add(K.grup); }
  hitung(k, d, langsung) { return new Promise((ya) => { const w = this.kerjaOrang = new Worker(new URL('./pekerja-orang.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => { w.terminate(); ya(e.data.pos); }; w.onerror = () => { w.terminate(); ya(null); }; w.postMessage(pesanOrang(k, d.orang, langsung)); }); }
  async muatOrang(id) {
    if (this.badan.has(id)) return; const d = await (await fetch(new URL(`./siap/orang-${id}.bin`, import.meta.url))).arrayBuffer(), h = new Uint32Array(d, 0, 4), P = new Int16Array(d, 16, (h[0] + h[2]) * 3), I = new Uint16Array(d, 16 + (h[0] + h[2]) * 6, h[1] + h[3]), g = new THREE.Group();
    for (const [a, n, i, m, kulit] of [[0, h[0], 0, h[1], true], [h[0], h[2], h[1], h[3], false]]) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(P.subarray(a * 3, (a + n) * 3), (v) => v / 200), 3)); if (kulit) { const q = G.attributes.position, l = new Float32Array(n); for (let c = 0; c < n; c++) l[c] = posisiLengan(ORANG[id], [q.getX(c), q.getY(c), q.getZ(c)]); G.setAttribute('aLengan', new THREE.BufferAttribute(l, 1)); } G.setIndex(new THREE.BufferAttribute(I.slice(i, i + m), 1)); G.computeVertexNormals(); const x = new THREE.Mesh(G, kulit ? this.kulit ||= this.matOrang('#e6dccb', .6, true) : this.celana ||= this.matOrang('#26272b', .85)); x.castShadow = x.receiveShadow = true; g.add(x); }
    this.badan.set(id, g);
  }
  /** Kulit dan celana yang tertutup baju tidak digambar sama sekali, jadi tidak bisa menembus kain. uHem = tinggi ujung bawah baju di sekeliling badan, uLengan = ujung lengan baju. Kakinya memudar di bawah. */
  matOrang(warna, kasar, kulit) {
    const m = new THREE.MeshStandardMaterial({ color: warna, roughness: kasar, transparent: true }), u = this.batasOrang;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vAsli; ${kulit ? 'attribute float aLengan; varying float vLengan;' : ''}`).replace('#include <project_vertex>', `#include <project_vertex>\nvAsli = transformed; ${kulit ? 'vLengan = aLengan;' : ''} { vec4 q = mvPosition; q.z -= .8; q = projectionMatrix * q; gl_Position.z = q.z / q.w * gl_Position.w; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAsli; uniform float uPudar, uDy, uSkala, uLengan, uZ, uHem[${SUDUT}], uLeher[${SUDUT}]; ${kulit ? 'varying float vLengan;' : ''}
        float hem() { float a = (atan(vAsli.x, vAsli.z) / 6.2831853 + .5) * ${SUDUT}., f = fract(a); int i = int(a) % ${SUDUT}; return mix(uHem[i], uHem[(i + 1) % ${SUDUT}], f) * uSkala; }
        float leher() { float a = (atan(vAsli.x, vAsli.z - uZ) / 6.2831853 + .5) * ${SUDUT}.; return uLeher[int(a) % ${SUDUT}]; }`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n float tg = vAsli.y + uDy; ${kulit ? 'if (vLengan > 0.) { if (vLengan < uLengan) discard; } else if (tg < 4. && tg > hem() + 1.2 && length(vec2(vAsli.x, vAsli.z - uZ)) > leher()) discard;' : 'if (tg > hem() + 1.2) discard;'}`)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(uPudar, uPudar + 15., vAsli.y + uDy);'); };
    m.customProgramCacheKey = () => 'orang' + !!kulit; return m;
  }
  ukurTepi(dy) { // ujung bawah dan ujung lengan baju yang sebenarnya, diukur dari kainnya
    const { panels, dasar } = this.kain, p = this.pos, u = this.batasOrang, hem = new Array(SUDUT).fill(-1e3), P = (n) => panels.find((q) => q.nama === n);
    for (const n of ['depan', 'belakang']) { const q = P(n), B = []; for (let c = 0; c <= q.nu; c++) { const k = q.p[q.i(c, q.nv)] * 3; B.push([p[k], p[k + 1], p[k + 2]]); } for (let c = 1; c < B.length; c++) for (let f = 0; f < 1; f += .1) { const [x, y, z] = B[c].map((v, i) => B[c - 1][i] + (v - B[c - 1][i]) * f), a = Math.floor((Math.atan2(x, z) / (2 * Math.PI) + .5) * SUDUT) % SUDUT; hem[a] = Math.max(hem[a], y); } }
    for (let r = 0; r < SUDUT; r++) for (let i = 0; i < SUDUT; i++) if (hem[i] < -900) { const a = hem[(i + 1) % SUDUT], b = hem[(i + SUDUT - 1) % SUDUT]; if (a > -900 || b > -900) hem[i] = Math.max(a, b); }
    // lubang leher: kulit di luar garis ini pasti tertutup baju
    const R = []; for (const n of ['depan', 'belakang']) { const q = P(n), h = this.kain.nh; for (let c = h - 7; c <= h + 7; c++) { const k = q.p[q.i(c, 0)] * 3; R.push([p[k], p[k + 2]]); } } const zs = R.map((r) => r[1]), z0 = (Math.min(...zs) + Math.max(...zs)) / 2, T = R.map(([x, z]) => [Math.atan2(x, z - z0), Math.hypot(x, z - z0)]).sort((a, b) => a[0] - b[0]);
    u.uZ.value = z0; u.uLeher.value = Array.from({ length: SUDUT }, (_, i) => { const a = ((i + .5) / SUDUT - .5) * 2 * Math.PI; let j = T.findIndex((t) => t[0] >= a); if (j < 0) j = 0; const A = T[(j + T.length - 1) % T.length], B = T[j], l = ((B[0] - A[0]) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) || 1, f = (((a - A[0]) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) / l; return A[1] + (B[1] - A[1]) * Math.min(1, f) - .3; });
    u.uHem.value = hem; u.uDy.value = dy; const o = ORANG[this.orang], q = lenganOrang(o), L = P(dasar.pj ? 'manset-kiri' : 'lengan-kiri'); let t = 1e3;
    for (let c = 0; c <= L.nu; c++) { const k = L.p[L.i(c, L.nv)] * 3; t = Math.min(t, posisiDi(q, o.lengan, [p[k], p[k + 1] - dy, p[k + 2]])); } u.uLengan.value = Math.max(.5, t - 1);
  }
  pasangOrang() {
    this.manekin.clear(); if (!this.orang) return; const dy = naik(this.kain, this.orang), k = this.kotak, hem = k.min.y; this.manekin.add(this.badan.get(this.orang)); this.manekin.position.y = dy;
    // celananya dibuat beda terang dengan bajunya supaya ujung bawah baju tetap kelihatan
    this.celana.color.set(terang(this.d.warna) < .3 ? '#7c838b' : '#26272b'); const bawah = Math.min(-88, hem - 9); this.batasOrang.uPudar.value = bawah; this.ukurTepi(dy); k.min.set(Math.min(k.min.x, -33), bawah, -14); k.max.set(Math.max(k.max.x, 33), 30, 14);
  }
  bahanBaru() {
    const d = this.d, tua = terang(d.warna) < .42, benang = campur(d.warna, tua ? '#ffffff' : '#20242c', tua ? .3 : .26), kancing = d.kancing || (tua ? campur(d.warna, '#0b0c10', .45) : '#f4f1ea');
    const a = buatBahan({ kain: d.kain, warna: d.warna, motif: d.motif, warna2: d.warna2 }), k2 = d.bagian.length ? buatBahan({ kain: d.kain, warna: d.warna2 }) : a, bn = new THREE.MeshStandardMaterial({ color: benang, roughness: .75 });
    for (const x of [a, k2]) x.specularIntensity = .35; const lama = this.bahan; if (!this.label && this.labelGambar) this.label = this.bahanLabel();
    this.bahan = { kaku: this.kaku(d), utama: a, benang: bn, kancing: new THREE.MeshPhysicalMaterial({ color: kancing, roughness: .32, clearcoat: .5, clearcoatRoughness: .3 }), lubang: new THREE.MeshBasicMaterial({ color: '#0a0a0a' }), lubangKancing: bn, sorot: bn, label: this.label, kedua: k2 };
    for (const x of BAGIAN) this.bahan[x] = d.bagian.includes(x) ? k2 : a;
    if (lama) for (const m of new Set(Object.values(lama))) if (m?.dispose && m !== this.label) { m.map?.dispose?.(); m.normalMap?.dispose?.(); m.dispose(); }
  }
  bahanLabel() { // label leher: kain arang dengan logo
    const c = document.createElement('canvas'), x = c.getContext('2d'), g = this.labelGambar; c.width = 512; c.height = 256; x.fillStyle = '#1e1e1e'; x.fillRect(0, 0, 512, 256); const w = 330, h = w * g.naturalHeight / g.naturalWidth; x.drawImage(g, 256 - w / 2, 128 - h / 2, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .8, side: THREE.DoubleSide });
  }
  /** Ganti warna atau kain. Warna polos cukup mengganti cat, jadi bisa digeser langsung. */
  gantiBahan(d) {
    const l = this.d; this.d = d; if (!this.bahan) return; const cepat = l && l.kain === d.kain && l.motif === 'polos' && d.motif === 'polos' && l.warna2 === d.warna2 && l.kancing === d.kancing && l.bagian.join() === d.bagian.join() && this.bahan.utama !== undefined;
    if (cepat) { const tua = terang(d.warna) < .42, m = this.bahan; m.utama.color.set(d.warna); m.utama.sheenColor.set(campur(d.warna, '#ffffff', .35)); m.benang.color.set(campur(d.warna, tua ? '#ffffff' : '#20242c', tua ? .3 : .26)); if (!d.kancing) m.kancing.color.set(tua ? campur(d.warna, '#0b0c10', .45) : '#f4f1ea'); if (this.orang) this.celana.color.set(terang(d.warna) < .3 ? '#7c838b' : '#26272b'); this.kotor = true; return; }
    this.bahanBaru(); this.bangun();
  }
  bangun() {
    if (!this.kain || !this.pos) return; const d = this.d; this.putar.rotation.y = 0; this.isi.scale.setScalar(1);
    this.K.bangun(this.kain, this.pos, this.m, this.oBangun || d.opsi, this.bahan, d.kantong); this.putar.updateMatrixWorld(true); this.kotak.setFromObject(this.K.badan); this.pasangOrang(); this.tempelSemua(); this.skala(); this.kotor = true;
  }
  /** Selama ditarik, baju direntangkan dulu. Kain yang sebenarnya dihitung begitu tarikannya berhenti sebentar. */
  skala() { const a = this.d.m, b = this.m; if (b) { this.isi.scale.set(a.dada / b.dada, a.panjang / b.panjang, 1); this.batasOrang.uSkala.value = a.panjang / b.panjang; } this.kotor = true; }
  ubahUkuran(d, langsung) { this.d = d; this.skala(); clearTimeout(this.tunda); this.tunda = setTimeout(() => this.jatuhkan(), langsung ? 0 : 220); }
  jatuhkan() {
    const d = this.d, k = this.susun(d), m = { ...d.m }, opsi = { ...d.opsi }, sama = this.pos && this.pos.length === k.pos.length; this.kerja?.terminate();
    if (sama) for (let i = 0; i < k.bebas.length; i++) if (k.bebas[i]) for (let c = 0; c < 3; c++) k.pos[i * 3 + c] = this.pos[i * 3 + c];
    const w = this.kerja = this.orang ? new Worker(new URL('./pekerja-orang.js', import.meta.url), { type: 'module' }) : new Worker(new URL('./inti/kain-pekerja.js', import.meta.url), { type: 'module' }), id = this.nomor = (this.nomor || 0) + 1; this.kabar(true);
    const selesai = () => { w.terminate(); if (this.kerja === w) { this.kerja = null; this.kabar(false); } };
    w.onmessage = (e) => { if (e.data.id !== this.nomor || !e.data.selesai) return; this.kain = k; this.pos = e.data.pos; this.m = m; this.oBangun = opsi; this.bangun(); selesai(); }; w.onerror = selesai;
    if (this.orang) return w.postMessage({ id, ...pesanOrang(k, this.orang, sama) });
    w.postMessage({ id, pos: k.pos, bebas: k.bebas, ikat: k.ikat, jarak: k.jarak, kuat: k.kuat, badan: k.badan, langkah: 84, ulang: 9 });
  }
  gambarKantong(daftar) { this.d.kantong = daftar; if (!this.K.H) return; this.K.gambarKantong(daftar); this.tempel('depan'); this.kotor = true; }

  // ================= desain yang ditempel =================
  /** q = { sumber, x, y, l, t, putar } dalam cm (x dari tengah ke kanan layar, y dari bahu), atau null */
  pasangDesain(sisi, q) { this.desain[sisi] = q; this.tempel(sisi); }
  tempelSemua() { this.tempel('depan'); this.tempel('belakang'); }
  tempel(sisi) {
    const lama = this.sablon.getObjectByName(sisi); if (lama) { lama.geometry.dispose(); this.sablon.remove(lama); } this.kotor = true;
    const q = this.desain[sisi]; if (!q || !this.K.H) return; const dpn = sisi === 'depan', s = dpn ? 1 : -1, m = this.m, k = this.d.kantong, nu = Math.max(8, Math.round(q.l)), nv = Math.max(8, Math.round(q.t)), c = Math.cos(q.putar), sn = Math.sin(q.putar);
    const naik = (x, y) => { let n = .1; if (!dpn) return this.d.opsi.yoke !== 'tanpa' && y < m.yoke + 4 ? .24 : n; if (m.plaket && Math.abs(x) < m.plaket / 2 + .3) n = .26; for (const z of k) { const a = z.sisi === 'kiri' ? z.x : -z.x - z.l; if (x > a - .4 && x < a + z.l + .4 && y > z.y - 2 && y < z.y + z.t + .4) n = Math.max(n, z.tutup !== 'tanpa' && y < z.y + 6 ? .78 : .5); } return n; };
    const pos = [], nor = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu - .5) * q.l, b = (j / nv - .5) * q.t, x = s * (q.x + a * c - b * sn), y = q.y + a * sn + b * c, z = this.K.di(sisi, x, y), t = naik(x, y); pos.push(z.p[0] + z.n[0] * t, z.p[1] + z.n[1] * t, z.p[2] + z.n[2] * t); nor.push(...z.n); uv.push(i / nu, 1 - j / nv); if (i < nu && j < nv) { const o = j * (nu + 1) + i, w = o + nu + 1; idx.push(o, w, o + 1, o + 1, w, w + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    let T = this.tekstur.get(sisi); if (!T || T.dari !== q.sumber) { T?.dispose(); T = new THREE.CanvasTexture(q.sumber); T.dari = q.sumber; T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; this.tekstur.set(sisi, T); } else if (q.segar) T.needsUpdate = true;
    const M = this['bahan_' + sisi] ||= new THREE.MeshStandardMaterial({ color: '#e8e8e8', transparent: true, roughness: .85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }); if (M.map !== T) { M.map = T; M.needsUpdate = true; }
    const h = new THREE.Mesh(g, M); h.name = sisi; h.receiveShadow = true; h.renderOrder = 3; this.sablon.add(h);
  }

  // ================= layar <-> baju =================
  keLayar(p) { V.fromArray(p).applyMatrix4(this.isi.matrixWorld).project(this.kam); return [(V.x + 1) / 2 * this.L.w, (1 - V.y) / 2 * this.L.h]; }
  /** titik pola (cm, x ke kanan layar) -> piksel kanvas */
  titik(sisi, x, y) { return this.K.H ? this.keLayar(this.K.di(sisi, sisi === 'depan' ? x : -x, y).p) : [0, 0]; }
  /** piksel kanvas -> cm di pola. Di luar baju dikira-kira dari bidang datar. */
  cm(sisi, px, py) {
    if (!this.K.H) return null; const r = this.sinar; r.setFromCamera(new THREE.Vector2(px / this.L.w * 2 - 1, 1 - py / this.L.h * 2), this.kam); const h = r.intersectObject(this.K.H[sisi].mesh, false)[0], s = sisi === 'depan' ? 1 : -1;
    if (h) return [s * h.uv.x, h.uv.y, true]; const o = r.ray, t = (9 - o.origin.z) / o.direction.z; return [(o.origin.x + o.direction.x * t) / this.isi.scale.x, -(o.origin.y + o.direction.y * t) / this.isi.scale.y, false];
  }
  /** garis ukur yang menempel di kain: titik layar, tempat gagang, dan arah tarikannya (piksel per cm) */
  garis(id) {
    if (!this.K.H) return null; const pj = this.d.opsi.lengan === 'panjang', g = this.K.garisUkur(id === 'lengan' ? (pj ? 'lenganPanjang' : 'lenganPendek') : id); if (!g || g.length < 2) return null;
    let t = g.filter((_, i) => i % 3 === 0 || i === g.length - 1).map((q) => this.keLayar(q.p)); if (id === 'dada') { let p = 0, q = 0; t.forEach((n, i) => { if (n[0] < t[p][0]) p = i; if (n[0] > t[q][0]) q = i; }); t = t.slice(Math.min(p, q), Math.max(p, q) + 1); if (p > q) t.reverse(); } const a = t[0], b = t[t.length - 1], v = this.d.m[id === 'lengan' ? (pj ? 'lenganPanjang' : 'lenganPendek') : id], n = id === 'dada' ? 2 * v : v;
    return { titik: t, pegang: b, arah: [(b[0] - a[0]) / n, (b[1] - a[1]) / n] };
  }

  // ================= gambar =================
  get bergerak() { return Math.abs(this.sudut - this.tuju) > .002 || Math.abs(this.px - this.pas()) > .01; }
  gambar(dt, tahan) {
    if (!this.K.H) return false; const p = this.pas(); if (!this.px) this.px = p;
    if (!tahan && Math.abs(this.px - p) > .01) { this.px += (p - this.px) * (1 - Math.exp(-dt * 6)); if (Math.abs(this.px - p) <= .012) this.px = p; this.kotor = true; }
    if (this.sudut !== this.tuju) { this.sudut += (this.tuju - this.sudut) * (1 - Math.exp(-dt * 9)); if (Math.abs(this.sudut - this.tuju) < .002) this.sudut = this.tuju; this.kotor = true; }
    if (!this.kotor) return false; this.kotor = false; this.putar.rotation.y = this.sudut; this.putar.updateMatrixWorld(true); this.bidik(); this.r.render(this.adegan, this.kam); return true;
  }
  /** foto satu sisi untuk mockup: kanvas transparan w x h */
  foto(sisi, w, h, maks) {
    const L = { w, h, x: w / 2, y: 20, sw: w * .95, sh: h - 50 }, a = this.putar.rotation.y, sn = this.suasana; if (sn) this.ruang(''); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.putar.rotation.y = sisi === 'depan' ? 0 : Math.PI; this.putar.updateMatrixWorld(true); this.bidik(L, Math.min(maks, this.pas(L)));
    this.r.render(this.adegan, this.kam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(this.r.domElement, 0, 0); c.tinggi = 20 + (this.kotak.max.y - this.kotak.min.y) * Math.min(maks, this.pas(L)); this.putar.rotation.y = a; if (sn) this.ruang(sn); const px = this.px; this.tata(this.L); this.px = px; return c;
  }
}
