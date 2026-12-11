# Wepeka — Aturan Kerja Claude (LOG MEMORY)

Pemilik proyek memulai **chat baru di setiap prompt**. Karena itu seluruh ingatan
proyek disimpan di folder `memory/` di repo ini. File ini (`CLAUDE.md`) otomatis
dibaca di awal setiap sesi.

## Wajib di awal setiap sesi
1. Baca `memory/KONTEKS.md` — gambaran proyek, keputusan, dan status terkini.
2. Baca 3–5 entri terakhir di `memory/LOG.md` — apa yang terakhir dikerjakan.
3. Kalau prompt menyambung pekerjaan lama, lanjutkan dari situ. Jangan tanya ulang
   hal yang sudah tercatat sebagai keputusan.

## Wajib di akhir setiap sesi (sebelum commit terakhir)
1. Tambahkan entri baru di **paling atas** `memory/LOG.md` (format di file itu).
2. Perbarui `memory/KONTEKS.md` bila ada keputusan baru, perubahan struktur,
   atau pertanyaan terbuka yang terjawab/bertambah.
3. Commit `memory/` bersama perubahan kode, lalu push ke branch kerja.

## Alur deploy
- Claude membuat/mengubah file HTML/CSS/JS di repo ini lalu push ke branch kerja.
- Pemilik menarik (pull) perubahan di **PC rumah**, lalu PC itulah yang
  push/deploy ke hosting. Claude tidak deploy langsung.
- Karena itu setiap hasil harus berupa file statis yang siap dipakai.

## Gaya
- Bahasa komunikasi: Bahasa Indonesia, santai tapi jelas.
- Gaya visual mengikuti situs wepeka.apparel yang sudah ada (`index.html`, `app.js`, `assets/`).
