# KONTEKS PROYEK WEPEKA

_Terakhir diperbarui: 2026-12-11_

## Ekosistem situs
| Bagian | Domain | Status |
|---|---|---|
| Apparel (konveksi kaos & seragam custom) | apparel.wepeka.com | **Sudah ada** — `index.html`, `app.js`, `assets/` di root repo |
| Situs induk | wepeka.com (disebut juga "wpk.com") | Belum dibuat di repo ini |
| wpk.id | wepeka.id? (perlu dipastikan) | Belum dibuat — terhubung ke wepeka.com & admin |
| Admin | (belum ditentukan) | Belum dibuat |

## Situs apparel yang sudah ada (ringkas)
- Satu halaman: hero/studio custom, karya, rak, sekilas, pesan, cara order, klien, kontak.
- Mode gelap/terang & bahasa ID/EN disimpan di localStorage (`wpk-mode`, `wpk-lang`).
- Kontak WhatsApp: wa.me/6289697066367 · Instagram: @wepeka.apparel
- Studio custom memakai jsPDF (export PDF).

## Keputusan
- Semua kerja berbasis LOG MEMORY (lihat `CLAUDE.md`). Tiap prompt = chat baru.
- Claude push ke branch kerja; PC rumah pemilik yang push/deploy ke hosting.

## Pertanyaan terbuka
- wpk.id itu domain `wepeka.id` sungguhan, atau portal penghubung?
- Admin mengelola apa (pesanan, katalog, konten, pelanggan)? Pakai backend apa?
- Hosting di mana (GitHub Pages / Netlify / Vercel / cPanel)?
- Struktur folder: satu repo dengan folder terpisah, atau repo terpisah per situs?
