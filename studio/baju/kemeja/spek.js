// Spesifikasi kemeja: daftar ukuran, angka awal S-XXL, pilihan model.
// Semua ukuran = ukuran BAJU JADI (bukan badan), dalam cm.
export const UKURAN = ['S', 'M', 'L', 'XL', 'XXL'];

// kode = huruf titik ukur di tech pack, tol = toleransi produksi (+/- cm)
export const KOLOM = [
  { id: 'dada', kode: 'A', nama: 'Lebar dada', bantu: 'Ketiak ke ketiak, baju rata', tol: 1, min: 38, maks: 85, grup: 'Badan' },
  { id: 'panjang', kode: 'B', nama: 'Panjang badan', bantu: 'Titik bahu dekat leher ke bawah', tol: 1, min: 50, maks: 100, grup: 'Badan' },
  { id: 'bahu', kode: 'C', nama: 'Lebar bahu', bantu: 'Jahitan bahu ke bahu', tol: 0.7, min: 34, maks: 70, grup: 'Badan' },
  { id: 'bawah', kode: 'D', nama: 'Lebar bawah', bantu: 'Sisi ke sisi di kelim', tol: 1, min: 38, maks: 90, grup: 'Badan' },
  { id: 'turunBahu', kode: 'E', nama: 'Turun bahu', bantu: 'Beda tinggi leher dan ujung bahu', tol: 0.5, min: 2, maks: 8, grup: 'Badan' },
  { id: 'armhole', kode: 'F', nama: 'Lubang lengan', bantu: 'Ujung bahu ke ketiak, lurus', tol: 0.7, min: 18, maks: 36, grup: 'Lengan' },
  { id: 'lenganPendek', kode: 'G', nama: 'Panjang lengan', bantu: 'Ujung bahu ke ujung lengan', tol: 0.7, min: 12, maks: 40, grup: 'Lengan', jika: (o) => o.lengan === 'pendek' },
  { id: 'lenganPanjang', kode: 'G', nama: 'Panjang lengan', bantu: 'Ujung bahu ke ujung manset', tol: 1, min: 45, maks: 78, grup: 'Lengan', jika: (o) => o.lengan === 'panjang' },
  { id: 'lenganAtas', kode: 'H', nama: 'Lebar lengan atas', bantu: 'Setengah lingkar, di ketiak', tol: 0.7, min: 14, maks: 34, grup: 'Lengan' },
  { id: 'bukaan', kode: 'I', nama: 'Bukaan lengan', bantu: 'Setengah lingkar ujung lengan', tol: 0.5, min: 11, maks: 30, grup: 'Lengan', jika: (o) => o.lengan === 'pendek' },
  { id: 'manset', kode: 'I', nama: 'Lingkar manset', bantu: 'Saat dikancing', tol: 0.5, min: 17, maks: 34, grup: 'Lengan', jika: (o) => o.lengan === 'panjang' },
  { id: 'tinggiManset', kode: 'J', nama: 'Tinggi manset', bantu: '', tol: 0.3, min: 3, maks: 9, grup: 'Lengan', jika: (o) => o.lengan === 'panjang' },
  { id: 'kerah', kode: 'K', nama: 'Lingkar kerah', bantu: 'Kancing ke lubang kancing', tol: 0.5, min: 32, maks: 56, grup: 'Kerah dan depan' },
  { id: 'daunKerah', kode: 'L', nama: 'Tinggi daun kerah', bantu: 'Di tengah belakang', tol: 0.2, min: 3.5, maks: 7, grup: 'Kerah dan depan', jika: (o) => o.kerah !== 'shanghai' },
  { id: 'ujungKerah', kode: 'M', nama: 'Panjang ujung kerah', bantu: '', tol: 0.2, min: 5, maks: 11, grup: 'Kerah dan depan', jika: (o) => o.kerah !== 'shanghai' },
  { id: 'kakiKerah', kode: 'N', nama: 'Tinggi kaki kerah', bantu: 'Di tengah belakang', tol: 0.2, min: 2, maks: 5, grup: 'Kerah dan depan' },
  { id: 'plaket', kode: 'O', nama: 'Lebar plaket', bantu: '', tol: 0.2, min: 2.5, maks: 5, grup: 'Kerah dan depan' },
  { id: 'yoke', kode: 'P', nama: 'Tinggi yoke belakang', bantu: 'Tengah belakang, dari jahitan kerah', tol: 0.3, min: 4, maks: 18, grup: 'Kerah dan depan', jika: (o) => o.yoke !== 'tanpa' },
];
export const kolomAktif = (o) => KOLOM.filter((k) => !k.jika || k.jika(o));

const buatTabel = (L, naik) => Object.fromEntries(UKURAN.map((u, i) => [u, Object.fromEntries(Object.keys(L).map((k) => [k, Math.round((L[k] + (naik[k] || 0) * (i - 2)) * 10) / 10]))]));

const NAIK = { dada: 3, panjang: 3, bahu: 2, bawah: 3, turunBahu: 0, armhole: 1, lenganPendek: 0.8, lenganPanjang: 1.5, lenganAtas: 1, bukaan: 0.8, manset: 1, tinggiManset: 0, kerah: 1.5, daunKerah: 0, ujungKerah: 0, kakiKerah: 0, plaket: 0, yoke: 0.3 };

// Work shirt: lebar + panjang persis Size Chart Wepeka Apparel (Phase 1). Angka lain = angka awal, bisa diubah.
export const TABEL_WORK = buatTabel({ dada: 55, panjang: 72, bahu: 48, bawah: 55, turunBahu: 4.5, armhole: 25.5, lenganPendek: 25, lenganPanjang: 61, lenganAtas: 24.5, bukaan: 21, manset: 25, tinggiManset: 6, kerah: 43, daunKerah: 4.8, ujungKerah: 7.5, kakiKerah: 3, plaket: 3.5, yoke: 9 }, NAIK);
export const TABEL_KEMEJA = buatTabel({ dada: 54, panjang: 74, bahu: 46, bawah: 53, turunBahu: 4.3, armhole: 24.5, lenganPendek: 24, lenganPanjang: 62, lenganAtas: 21.5, bukaan: 18, manset: 24, tinggiManset: 6.5, kerah: 41, daunKerah: 4.5, ujungKerah: 7, kakiKerah: 3, plaket: 3.2, yoke: 8 }, { ...NAIK, panjang: 2 });

export const PILIHAN = [
  { id: 'lengan', nama: 'Lengan', isi: [['pendek', 'Pendek'], ['panjang', 'Panjang']] },
  { id: 'kerah', nama: 'Kerah', isi: [['klasik', 'Klasik'], ['lebar', 'Lebar'], ['kancing', 'Berkancing'], ['shanghai', 'Shanghai']] },
  { id: 'plaket', nama: 'Plaket depan', isi: [['luar', 'Plaket luar'], ['lipat', 'Lipat dalam'], ['sembunyi', 'Kancing sembunyi']] },
  { id: 'manset', nama: 'Manset', isi: [['siku', 'Siku'], ['bulat', 'Bulat'], ['serong', 'Serong']], jika: (o) => o.lengan === 'panjang' },
  { id: 'yoke', nama: 'Yoke', isi: [['lurus', 'Lurus'], ['western', 'Western'], ['tanpa', 'Tanpa yoke']] },
  { id: 'lipit', nama: 'Lipit belakang', isi: [['kotak', 'Lipit tengah'], ['samping', 'Dua lipit'], ['tanpa', 'Polos']] },
  { id: 'kelim', nama: 'Bawah baju', isi: [['lurus', 'Lurus'], ['lengkung', 'Lengkung']] },
];

export const BENTUK_KANTONG = [['siku', 'Siku'], ['serong', 'Serong'], ['bulat', 'Bulat'], ['lancip', 'Lancip']];
export const TUTUP_KANTONG = [['tanpa', 'Tanpa tutup'], ['lurus', 'Tutup lurus'], ['lancip', 'Tutup lancip']];

export const BAGIAN_WARNA = [['kerah', 'Kerah'], ['yoke', 'Yoke'], ['plaket', 'Plaket'], ['kantong', 'Kantong'], ['lengan', 'Lengan'], ['manset', 'Manset']];

// Kampuh (cm) yang dipakai pola dan ditulis di tech pack.
export const KAMPUH = { sisi: 1.2, bahu: 1.2, armhole: 1.2, leher: 1, kerah: 1, kelimBadan: 2.5, kelimLengan: 3, kantong: 1, atasKantong: 3, manset: 1, yoke: 1.2 };
export const LIPIT = 3; // lipit tengah menambah 2 x 3 cm; dua lipit menambah 2 x 3 cm
export const LONGGAR_KEPALA = 0.6; // kelonggaran kepala lengan
export const LEBIH_MANSET = 2.5;
export const LIPIT_LENGAN = 2.5; // dua lipit di ujung lengan
