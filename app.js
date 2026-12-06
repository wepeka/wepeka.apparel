/* wepeka.apparel — kaos di pembuka adalah studio custom (warna dari bayangan foto asli, desain diunggah dan digeser langsung), form pesanan, dan brief PDF. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function luma(h) { var c = rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function shade(h, a) { var c = rgb(h), t = a < 0 ? 0 : 255, p = Math.abs(a); return '#' + c.map(function (v) { return ('0' + Math.round(v + (t - v) * p).toString(16)).slice(-2); }).join(''); }
  function normHex(v) {
    v = String(v).trim().replace(/^#?/, '#');
    if (/^#[0-9a-fA-F]{3}$/.test(v)) v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
  }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function loadImg(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; }); }

  /* ---------- bahasa (ID/EN) dan tampilan (gelap/terang) ---------- */
  var ROOT = document.documentElement, LANG = ROOT.lang === 'en' ? 'en' : 'id', ready = false;
  var DICT = {"Bagian dari wepeka.com ↗": "Part of wepeka.com ↗", "Bagian dari wepeka.com": "Part of wepeka.com", "Studio custom": "Custom studio", "Portofolio": "Portfolio", "Cara order": "How to order", "Form pesanan": "Order form", "Kontak": "Contact", "Pesan": "Order", "Beranda": "Home", "Warnamu,": "Your colors,", "kami jahit.": "sewn by us.", "Atur langsung di kaosnya. Ganti warna, pasang desain Anda, lalu lihat hasilnya dari depan dan belakang.": "Set it up right on the T-shirt. Change the color, place your design, then see the result from the front and back.", "Depan": "Front", "Belakang": "Back", "Unggah desain": "Upload design", "Seret desain di kaos untuk memindahkannya. File gambar juga bisa dijatuhkan langsung ke kaos.": "Drag the design on the T-shirt to move it. You can also drop an image file straight onto the T-shirt.", "Warna": "Color", "Desain": "Design", "Bahan": "Fabric", "Pilih bebas": "Pick any", "Kode warna (HEX)": "Color code (HEX)", "Pakai": "Apply", "Sisi yang sedang diatur:": "Side being edited:", ". PNG dengan latar transparan paling pas. JPG, WEBP, dan SVG juga bisa.": ". A PNG with a transparent background works best. JPG, WEBP, and SVG also work.", "Posisi cepat": "Quick position", "Ukuran": "Size", "Putar": "Rotate", "Hapus desain di sisi ini": "Remove the design on this side", "Lanjut pesan": "Continue to order", "Sablon": "Screen print", "Bordir": "Embroidery", "Kaos oversize": "Oversize tee", "Custom warna": "Custom colors", "Yang sudah kami kerjakan": "Work we've made", "Lihat semua portofolio": "See the full portfolio", "Lihat semua karya": "See all work", "Sudah fiks? Tinggal isi jumlah.": "All set? Just fill in the quantities.", "Bagian ini khusus untuk yang sudah yakin dengan kaosnya. Warna, bahan, dan desain dari kaos di atas ikut tercatat otomatis.": "This part is for when you're sure about your T-shirt. The color, fabric, and design from the T-shirt above are recorded automatically.", "Kaos lengan pendek oversize": "Oversize short-sleeve T-shirt", "Warna kain": "Fabric color", "Desain depan": "Front design", "Desain belakang": "Back design", "Ubah pilihan di kaos": "Change choices on the T-shirt", "Nama atau brand": "Name or brand", "Nomor WhatsApp": "WhatsApp number", "Jumlah per ukuran": "Quantity per size", "Catatan": "Notes", "Estimasi pengerjaan 21 hari kerja": "Estimated production time: 21 working days", ", terhitung setelah deal kesepakatan.": ", counted from the day the deal is agreed.", "Unduh brief PDF": "Download brief PDF", "Kirim via WhatsApp": "Send via WhatsApp", "Salin ringkasan": "Copy summary", "Tombol WhatsApp membuka chat dengan ringkasan pesanan yang sudah terisi. Lampirkan PDF brief dan file desain asli di chat itu. Warna di layar bisa berbeda dari warna kain, jadi warna akhir mengikuti kartu warna kain.": "The WhatsApp button opens a chat with your order summary already filled in. Attach the brief PDF and the original design file in that chat. Colors on screen can differ from the fabric, so the final color follows the fabric color card. The brief and summary are written in Indonesian for our production team.", "Empat langkah": "Four steps", "Atur kaosnya": "Set up the T-shirt", "Pilih warna dan bahan, lalu pasang desain Anda langsung di kaos pada bagian atas halaman.": "Choose the color and fabric, then place your design right on the T-shirt at the top of the page.", "Isi form pesanan": "Fill in the order form", "Tulis jumlah per ukuran, lalu unduh brief PDF. Semua pilihan Anda tercatat di sana.": "Enter the quantity per size, then download the brief PDF. All your choices are recorded there.", "Kirim ke tim wepeka": "Send it to the wepeka team", "Tekan Kirim via WhatsApp, lalu lampirkan PDF dan file desain asli di chat.": "Tap Send via WhatsApp, then attach the PDF and the original design file in the chat.", "Produksi dan kirim": "Production and delivery", "Dipotong, dijahit, diperiksa, lalu dikirim ke alamat Anda. Estimasi 21 hari kerja setelah deal kesepakatan.": "Cut, sewn, checked, then shipped to your address. Estimated 21 working days after the deal is agreed.", "Untuk siapa": "Who it's for", "Warna mengikuti dunia Anda": "Colors that follow your world", "Setiap klien punya palet sendiri. Geser kartunya atau tekan kancing di bawah untuk memutar.": "Every client has their own palette. Drag the cards or press the buttons below to rotate.", "Baru punya ide juga boleh": "Just an idea is fine too", "Punya desain?": "Got a design?", "Kirim saja.": "Send it over.", "Chat langsung dengan admin kami lewat WhatsApp, atau kirim email. Lampirkan brief PDF dari form pesanan supaya tim bisa langsung menindaklanjuti.": "Chat directly with our admin on WhatsApp, or send an email. Attach the brief PDF from the order form so the team can follow up right away.", "Chat WhatsApp": "Chat on WhatsApp", "[alamat diisi di sini]": "[address goes here]", "Website induk": "Parent website", "Semua karya untuk klien": "All client work", "Kaos yang kami produksi untuk klien, tampak depan, belakang, dan saat dikenakan. Tekan foto untuk memperbesar.": "T-shirts we produced for clients, shown front, back, and as worn. Tap a photo to enlarge.", "Kaos oversize · Charcoal": "Oversize tee · Charcoal", "Kaos oversize · Khaki": "Oversize tee · Khaki", "Kaos oversize · Hitam": "Oversize tee · Black", "Kaos oversize · Hijau tua": "Oversize tee · Dark green", "Giliran brand-mu.": "Your brand is next.", "Desain kaosmu": "Design your tee", "Yang sering ditanyakan": "Frequently asked", "Belum menemukan jawabannya? Tanyakan langsung ke admin kami lewat WhatsApp.": "Didn't find your answer? Ask our admin directly on WhatsApp.", "Pemesanan": "Ordering", "Bahan dan ukuran": "Fabric and sizes", "Produksi dan pengiriman": "Production and shipping", "Bagaimana cara memesan?": "How do I order?", "Atur kaosnya di beranda: pilih warna dan bahan, lalu pasang desain Anda. Setelah itu isi jumlah per ukuran di form pesanan dan tekan Kirim via WhatsApp, atau unduh brief PDF lalu kirim ke admin kami.": "Set up the T-shirt on the home page: choose the color and fabric, then place your design. After that, enter the quantity per size in the order form and tap Send via WhatsApp, or download the brief PDF and send it to our admin.", "Berapa minimal pemesanan?": "What is the minimum order?", "Berapa harganya?": "How much does it cost?", "Bahan apa saja yang tersedia?": "Which fabrics are available?", "Cotton combed 30s, 24s, 20s, dan 16s. Semakin kecil angkanya, semakin tebal kainnya: 30s paling tipis dan adem, 16s paling tebal (heavyweight).": "Cotton combed 30s, 24s, 20s, and 16s. The smaller the number, the thicker the fabric: 30s is the thinnest and coolest, 16s is the thickest (heavyweight).", "Ukuran apa saja yang bisa dipesan?": "Which sizes can I order?", "Apakah warna kaos akan sama dengan di layar?": "Will the T-shirt color match what I see on screen?", "Warna di layar bisa sedikit berbeda dari warna kain. Warna akhir mengikuti kartu warna kain.": "Colors on screen can differ slightly from the fabric. The final color follows the fabric color card.", "File desain seperti apa yang perlu dikirim?": "What kind of design file should I send?", "Untuk pratinjau di kaos cukup PNG, JPG, WEBP, atau SVG. Untuk produksi, kirim file asli beresolusi tinggi (PNG, PDF, AI, atau CDR) lewat WhatsApp.": "For the preview on the T-shirt, a PNG, JPG, WEBP, or SVG is enough. For production, send the original high-resolution file (PNG, PDF, AI, or CDR) via WhatsApp.", "Belum punya desain. Bisa dibantu?": "I don't have a design yet. Can you help?", "Berapa lama pengerjaannya?": "How long does production take?", "Estimasi 21 hari kerja, terhitung setelah deal kesepakatan.": "Estimated 21 working days, counted from the day the deal is agreed.", "Bagaimana sistem pembayarannya?": "How does payment work?", "Pengiriman ke mana saja?": "Where do you ship?", "Sudah jelas? Mulai desain.": "All clear? Start designing.", "wepeka apparel, ke beranda": "wepeka apparel, go to home", "Menu utama": "Main menu", "Chat WhatsApp dengan admin": "Chat with our admin on WhatsApp", "Mockup kaos tampak depan dengan warna dan desain pilihan Anda": "T-shirt mockup, front view, with your chosen color and design", "Mockup kaos tampak belakang dengan warna dan desain pilihan Anda": "T-shirt mockup, back view, with your chosen color and design", "Desain di sisi depan. Seret untuk memindahkan. Tombol panah menggeser, plus dan minus mengubah ukuran.": "Design on the front. Drag to move. Arrow keys nudge it, plus and minus resize it.", "Desain di sisi belakang. Seret untuk memindahkan. Tombol panah menggeser, plus dan minus mengubah ukuran.": "Design on the back. Drag to move. Arrow keys nudge it, plus and minus resize it.", "Sisi kaos": "T-shirt side", "Atur kaos": "Set up the T-shirt", "Pilihan 48 warna kain": "48 fabric colors", "Ketebalan cotton combed": "Cotton combed thickness", "Putar ke kartu sebelumnya": "Rotate to the previous card", "Putar ke kartu berikutnya": "Rotate to the next card", "Perbesar foto kaos": "Enlarge T-shirt photo", "Perbesar foto": "Enlarge photo", "Ringkasan brief pesanan": "Order brief summary", "Foto diperbesar": "Enlarged photo", "Tutup": "Close", "Kaos charcoal untuk Toneeto's Kitchen & Coffee, tampak depan dengan logo di dada dan tampak belakang bertuliskan Made With Love": "Charcoal T-shirt for Toneeto's Kitchen & Coffee, front with a chest logo and back reading Made With Love", "Kaos khaki untuk Taroma, tampak depan dengan logo Taroma di dada dan tampak belakang bertuliskan Soil To Soul, That's Taroma": "Khaki T-shirt for Taroma, front with the Taroma chest logo and back reading Soil To Soul, That's Taroma", "Kaos hitam untuk Toneeto's, tampak depan dengan logo kecil di dada dan tampak belakang bertuliskan Taste The Grind, Serve With Pride dengan gambar burger": "Black T-shirt for Toneeto's, front with a small chest logo and back reading Taste The Grind, Serve With Pride with a burger graphic", "Kaos hitam untuk Toneeto's Kitchen & Coffee, tampak depan dengan logo berwarna dan tampak belakang bertuliskan Too Tasty To Share dengan karakter kartun": "Black T-shirt for Toneeto's Kitchen & Coffee, front with a color logo and back reading Too Tasty To Share with a cartoon character", "Kaos hijau tua untuk Garvita, tampak depan dengan logo di dada dan tampak belakang bertuliskan Brewed With Passion dengan foto kopi dan roti": "Dark green T-shirt for Garvita, front with a chest logo and back reading Brewed With Passion with a photo of coffee and bread", "Dada tengah": "Center chest", "Dada kiri": "Left chest", "Dada kanan": "Right chest", "Tengah besar": "Large center", "Punggung besar": "Large back", "Punggung atas": "Upper back", "Tengkuk": "Nape", "Tipis, ringan, dan adem. Cocok untuk kaos harian dan kaos event.": "Thin, light, and cool. Good for everyday and event tees.", "Ketebalan standar distro. Paling sering dipilih.": "The standard streetwear weight. The most popular choice.", "Tebal dan lebih kaku. Jatuhnya rapi untuk potongan oversize.": "Thick and stiffer. Drapes neatly in an oversize cut.", "Heavyweight. Paling tebal, tampak boxy dan kokoh.": "Heavyweight. The thickest, with a boxy, sturdy look.", "Cafe & resto": "Cafes & restaurants", "Apron, kaos kru, dan merchandise yang senada dengan tempat Anda.": "Aprons, crew tees, and merchandise that match your place.", "Sekolah & kampus": "Schools & campuses", "Polo, kemeja, kaos angkatan, sampai jaket almamater.": "Polos, shirts, class tees, and varsity jackets.", "Komunitas": "Communities", "Jersey dan kaos komunitas dengan warna yang berani dan kontras.": "Jerseys and community tees in bold, contrasting colors.", "Event & panitia": "Events & committees", "Kaos panitia, ID card, dan merchandise acara.": "Committee tees, ID cards, and event merchandise.", "Perusahaan": "Companies", "Kemeja batik, polo, dan seragam dengan warna brand Anda.": "Batik shirts, polos, and uniforms in your brand colors.", "Brand lokal": "Local brands", "Hoodie, kaos, dan koleksi untuk label clothing Anda sendiri.": "Hoodies, tees, and collections for your own clothing label.", "Putih": "White", "Abu Muda": "Light Grey", "Abu Misty": "Misty Grey", "Abu Tua": "Dark Grey", "Hitam": "Black", "Mocca": "Mocha", "Coklat Susu": "Milk Brown", "Coklat Tua": "Dark Brown", "Bata": "Brick", "Merah Cabe": "Chili Red", "Merah Hati": "Deep Red", "Salem": "Salmon", "Pink Baby": "Baby Pink", "Kuning Lemon": "Lemon Yellow", "Kuning Kenari": "Canary Yellow", "Emas": "Gold", "Oranye": "Orange", "Karamel": "Caramel", "Hijau Stabilo": "Neon Green", "Hijau Fuji": "Fuji Green", "Hijau Tosca": "Teal", "Lumut": "Moss", "Hijau Botol": "Bottle Green", "Biru Langit": "Sky Blue", "Biru Muda": "Light Blue", "Biru Elektrik": "Electric Blue", "Biru Benhur": "Royal Blue", "Dongker": "Dark Navy", "Ungu": "Purple", "Warna custom": "Custom color", "Minimal 12 pcs untuk tiap desain.": "The minimum is 12 pcs per design.", "Harga tergantung tipe dan desain yang dipilih. Kirim kebutuhan Anda lewat form pesanan atau WhatsApp, lalu admin kami mengirimkan penawarannya.": "The price depends on the type and design you choose. Send your needs through the order form or WhatsApp, and our admin will send you a quote.", "Ukuran mulai dari XS. Di luar ukuran standar, kami bisa membuat ukuran custom sebesar apa pun.": "Sizes start from XS. Beyond the standard sizes, we can make custom sizes as large as you need.", "Bisa. Wepeka menyediakan jasa pembuatan desain dengan biaya mulai dari Rp300.000.": "Yes. Wepeka offers a design service starting from Rp300,000.", "DP 50% di awal, lalu pelunasan setelah barang selesai dan sebelum dikirim. Kesepakatan dituangkan dalam MoU yang dikirimkan oleh pihak Wepeka.": "A 50% down payment up front, then the balance once the goods are finished and before they ship. The agreement is set out in an MoU sent by Wepeka.", "Gratis ongkos kirim untuk wilayah Kediri dan Surabaya. Pengiriman ke seluruh Indonesia juga bisa, dengan ongkos kirim ditanggung klien.": "Free shipping for the Kediri and Surabaya areas. We also ship anywhere in Indonesia, with shipping costs paid by the client.", "Minimal 12 pcs untuk tiap desain. Butuh ukuran lain? Tulis ukuran custom di catatan.": "Minimum 12 pcs per design. Need another size? Write your custom size in the notes.", "Sudah fiks? Isi brief pesanan.": "All set? Fill in your order brief.", "Pilih sendiri item, bahan, dan warna, lalu unggah desain Anda di sini. Simulasi kaos di beranda hanya untuk melihat gambaran, jadi tidak ikut tercatat di brief.": "Choose the item, fabric, and color yourself, then upload your design here. The T-shirt simulator on the home page is only a preview, so it is not recorded in the brief.", "Jumlah": "Quantity", "Lihat gambaran di simulasi kaos": "Preview it in the T-shirt simulator", "Pilih item": "Choose an item", "Kaos regular": "Regular tee", "Kaos lengan panjang": "Long-sleeve tee", "Kemeja": "Shirt", "Jaket": "Jacket", "Lainnya (tulis di catatan)": "Other (write it in the notes)", "Pilih bahan": "Choose a fabric", "Bahan lain (tulis di catatan)": "Another fabric (write it in the notes)", "Belum tahu, minta rekomendasi admin": "Not sure, ask our admin for a recommendation", "Contoh: Hitam, Navy, atau #1F3FBF": "Example: Black, Navy, or #1F3FBF", "Pilih warna": "Pick a color", "Pilih file": "Choose file", "Hapus": "Remove", "Unggah desain depan": "Upload front design", "Unggah desain belakang": "Upload back design", "File desain diunggah terpisah dari simulasi. Gambar (PNG, JPG, WEBP, SVG) ikut masuk ke brief PDF. Untuk PDF, AI, CDR, dan PSD hanya namanya yang dicatat, jadi kirim file aslinya lewat WhatsApp.": "Design files are uploaded separately from the simulator. Images (PNG, JPG, WEBP, SVG) are included in the brief PDF. For PDF, AI, CDR, and PSD only the file name is recorded, so send the original file via WhatsApp.", "Unduh brief PDF, lalu tekan Kirim via WhatsApp. Chat ke admin wepeka terbuka dengan ringkasan pesanan yang sudah terisi; lampirkan PDF brief dan file desain asli di chat itu. Warna di layar bisa berbeda dari warna kain, jadi warna akhir mengikuti kartu warna kain.": "Download the brief PDF, then tap Send via WhatsApp. A chat with the wepeka admin opens with your order summary already filled in; attach the brief PDF and the original design file in that chat. Colors on screen can differ from the fabric, so the final color follows the fabric color card. The brief and summary are written in Indonesian for our production team.", "Unduh mockup": "Download mockup", "Lihat gambarannya": "See a preview", "Coba warna dan desain Anda di simulasi kaos. Mockupnya bisa diunduh. Langkah ini opsional.": "Try your color and design in the T-shirt simulator. You can download the mockup. This step is optional.", "Pilih item, bahan, dan warna, unggah desain, lalu tulis jumlah per ukuran. Unduh brief PDF-nya.": "Choose the item, fabric, and color, upload your design, then enter the quantity per size. Download the brief PDF.", "Kirim ke admin wepeka": "Send it to the wepeka admin", "Tekan Kirim via WhatsApp, lalu lampirkan brief PDF dan file desain asli di chat.": "Tap Send via WhatsApp, then attach the brief PDF and the original design file in the chat.", "Buka Form pesanan: pilih item, bahan, dan warna, unggah desain, lalu isi jumlah per ukuran. Unduh brief PDF dan kirim ke admin kami lewat WhatsApp. Simulasi kaos di beranda bisa dipakai lebih dulu untuk melihat gambarannya.": "Open the Order form: choose the item, fabric, and color, upload your design, then enter the quantity per size. Download the brief PDF and send it to our admin via WhatsApp. You can use the T-shirt simulator on the home page first to see a preview.", "Cara pakai simulasi": "How to use the simulator", "Coba warna": "Try a color", "Pasang desain": "Place a design", "Sekilas": "At a glance", "Yang perlu Anda tahu": "What you need to know", "Enam hal yang paling sering ditanyakan sebelum memesan.": "Six things people ask most before ordering.", "Minimal order": "Minimum order", "Untuk tiap desain.": "Per design.", "Pengerjaan": "Production", "hari": "days", "Hari kerja, terhitung setelah deal kesepakatan.": "Working days, counted from the day the deal is agreed.", "Pembayaran": "Payment", "DP": "Deposit", "Pelunasan setelah barang selesai, sebelum dikirim. Ada MoU dari Wepeka.": "Balance due once the goods are finished, before shipping. With an MoU from Wepeka.", "Mulai dari XS, bisa custom size sebesar apa pun.": "From XS up, with custom sizes as large as you need.", "Jasa desain": "Design service", "rb": "k", "Biaya mulai dari Rp300.000 kalau belum punya desain.": "From Rp300,000 if you don't have a design yet.", "Pengiriman": "Shipping", "Gratis": "Free", "Ongkir gratis untuk Kediri dan Surabaya. Kota lain ditanggung klien.": "Free shipping for Kediri and Surabaya. Other cities are paid by the client.", "Lihat jawaban lengkap di FAQ": "See the full answers in the FAQ", "Kelengkapan brief": "Brief completeness", "Rak karya": "On the rail", "Lihat lebih dekat.": "Take a closer look.", "Arahkan kursor ke kaos di rak atau tekan namanya. Tekan kaosnya untuk melihat sisi depan dan belakang.": "Hover over a T-shirt on the rail or tap its name. Tap the T-shirt to see its front and back.", "Karya di rak": "Works on the rail", "Pesan seperti ini": "Order one like this", "Hijau tua": "Dark green", "Kemeja kerja hitam untuk Garvita Semeru, tampak depan dengan tulisan United as One dan logo di dada, tampak belakang bertuliskan Together We Are One": "Black work shirt for Garvita Semeru, front with United as One and a chest logo, back reading Together We Are One", "Polo merah untuk English House dengan kerah putih bergaris, logo English House di dada dan tulisan English Unlocks Future di lengan, tampak depan, belakang, dan samping": "Red polo for English House with a striped white collar, the English House chest logo and English Unlocks Future on the sleeve, shown front, back, and side", "Kaos ungu untuk Kalam Kasih, tampak depan dengan logo salib di dada dan tampak belakang bertuliskan Jangan Berbuat Dosa Lagi Agar Hidupmu Diselamatkan": "Purple T-shirt for Kalam Kasih, front with a cross logo on the chest and back reading Jangan Berbuat Dosa Lagi Agar Hidupmu Diselamatkan (Sin no more, so your life is saved)", "Kaos biru untuk Familia, tampak depan dengan tulisan We Are Familia dan tampak belakang bertuliskan Es Tas Es Mia Familia dengan ilustrasi tim basket": "Blue T-shirt for Familia, front reading We Are Familia and back reading Es Tas Es Mia Familia with a basketball team illustration", "Kemeja kerja · Hitam": "Work shirt · Black", "Polo · Merah": "Polo · Red", "Kaos oversize · Ungu": "Oversize tee · Purple", "Kaos oversize · Biru": "Oversize tee · Blue"};
  var RX = [[/^Kaos (.+) saat dikenakan, tampak depan$/, '$1 T-shirt as worn, front view'], [/^Kaos (.+) saat dikenakan, tampak belakang$/, '$1 T-shirt as worn, back view'],
    [/^Kemeja (.+) saat dikenakan, tampak depan$/, '$1 shirt as worn, front view'], [/^Kemeja (.+) saat dikenakan, tampak belakang$/, '$1 shirt as worn, back view'],
    [/^Polo (.+) saat dikenakan, tampak depan$/, '$1 polo as worn, front view'], [/^Polo (.+) saat dikenakan, tampak belakang$/, '$1 polo as worn, back view'],
    [/^Kaos (.+) untuk (.+), tampak belakang saat dikenakan$/, '$1 T-shirt for $2, back view as worn'], [/^Kaos untuk (.+)$/, 'T-shirt for $1']];
  function tr(id, en) { return LANG === 'en' ? en : id; }
  function tl(s) { return LANG === 'en' && Object.prototype.hasOwnProperty.call(DICT, s) ? DICT[s] : s; }
  function toEn(s) {
    if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
    for (var i = 0; i < RX.length; i++) if (RX[i][0].test(s)) return s.replace(RX[i][0], RX[i][1]);
    return null;
  }
  var ORIG = new WeakMap(), ORIGA = new WeakMap(), ATTRS = ['aria-label', 'alt', 'placeholder', 'title'];
  function applyLang() {
    var en = LANG === 'en', w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
      if (en) {
        if (ORIG.has(n)) return;
        var raw = n.nodeValue, k = raw.trim(); if (!k) return;
        var e = toEn(k); if (e == null) return;
        ORIG.set(n, raw); n.nodeValue = raw.replace(k, function () { return e; });
      } else if (ORIG.has(n)) { n.nodeValue = ORIG.get(n); ORIG.delete(n); }
    });
    document.querySelectorAll('[aria-label],[alt],[placeholder],[title]').forEach(function (el) {
      var m = ORIGA.get(el) || {};
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        if (en) {
          if (a in m) return;
          var v = el.getAttribute(a), e = toEn(v.trim()); if (e == null) return;
          m[a] = v; el.setAttribute(a, e);
        } else if (a in m) { el.setAttribute(a, m[a]); delete m[a]; }
      });
      ORIGA.set(el, m);
    });
  }
  function syncToggles() {
    var light = ROOT.getAttribute('data-mode') === 'light';
    $('lang-code').textContent = LANG === 'en' ? 'ID' : 'EN';
    $('lang-btn').setAttribute('aria-label', LANG === 'en' ? 'Ganti ke Bahasa Indonesia' : 'Switch to English');
    $('mode-btn').setAttribute('aria-label', light ? tr('Ganti ke tampilan gelap', 'Switch to dark mode') : tr('Ganti ke tampilan terang', 'Switch to light mode'));
    $('mode-btn').setAttribute('aria-pressed', light ? 'true' : 'false');
  }
  function setMode(m, save) {
    var light = m === 'light';
    ROOT.setAttribute('data-mode', light ? 'light' : 'dark');
    var logo = document.querySelector('.head .logo img'); if (logo) logo.src = 'assets/lockup-' + (light ? 'red' : 'cream') + '.png';
    document.querySelectorAll('.kc').forEach(function (im) { im.src = 'assets/button-' + (light ? 'red' : 'cream') + '.png'; });
    if (save) { try { localStorage.setItem('wpk-mode', light ? 'light' : 'dark'); } catch (e) {} }
    syncToggles();
  }
  function setLang(l, save) {
    LANG = l === 'en' ? 'en' : 'id'; ROOT.lang = LANG;
    if (save) { try { localStorage.setItem('wpk-lang', LANG); } catch (e) {} }
    if (ready) relangDynamic();
    rackText();
    applyLang(); syncToggles();
  }

  /* ---------- miring mengikuti kursor ---------- */
  function tilt(area, target, max, base) {
    if (!fine || reduced) return;
    area.addEventListener('pointermove', function (e) {
      var r = area.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty('--ry', (x * max * 2 + (base || 0)).toFixed(2) + 'deg');
      target.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg');
    });
    area.addEventListener('pointerleave', function () { target.style.removeProperty('--ry'); target.style.removeProperty('--rx'); });
  }

  /* ---------- mesin kaos: bayangan lipatan dari foto, warna dari pilihan ---------- */
  var TW = 993, TH = 1000, T = {}, cache = {}, order = [];
  var BODY = { front: 574, back: 536 };            // lebar badan (px) pada gambar, untuk perkiraan cm
  var CHEST_CM = 58;                                // asumsi lebar dada kaos oversize ukuran L
  function loadTee(view) {
    return loadImg('assets/tee-' + view + '.png').then(function (im) {
      var c = mk(TW, TH), x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, TW, TH);
      var d = x.getImageData(0, 0, TW, TH).data, n = TW * TH, v = new Uint8Array(n), a = new Uint8Array(n);
      var mul = mk(TW, TH), mx = mul.getContext('2d'), mi = mx.createImageData(TW, TH);
      var mask = mk(TW, TH), kx = mask.getContext('2d'), ki = kx.createImageData(TW, TH);
      for (var i = 0; i < n; i++) {
        var j = i * 4, s = d[j], g = Math.min(255, Math.round(s * 255 / 200));
        v[i] = s; a[i] = d[j + 3];
        mi.data[j] = mi.data[j + 1] = mi.data[j + 2] = g; mi.data[j + 3] = 255; ki.data[j + 3] = d[j + 3];
      }
      mx.putImageData(mi, 0, 0); kx.putImageData(ki, 0, 0);
      T[view] = { v: v, a: a, mul: mul, mask: mask };
    });
  }
  function base(view, hex, k) {
    var key = view + hex + k;
    if (cache[key]) return cache[key];
    var t = T[view], c = mk(TW, TH), x = c.getContext('2d'), im = x.createImageData(TW, TH), o = im.data;
    var col = rgb(hex), lift = 46 * (1 - luma(hex));
    for (var i = 0, n = TW * TH; i < n; i++) {
      var al = t.a[i]; if (!al) continue;
      var s = 1 + (t.v[i] / 200 - 1) * k, add = (s - 0.82) * lift, j = i * 4;
      o[j] = col[0] * s + add; o[j + 1] = col[1] * s + add; o[j + 2] = col[2] * s + add; o[j + 3] = al;
    }
    x.putImageData(im, 0, 0);
    cache[key] = c; order.push(key);
    if (order.length > 10) delete cache[order.shift()];
    return c;
  }
  var tmp = mk(TW, TH), tx = tmp.getContext('2d');
  function drawDesign(x, d) {
    x.save(); x.translate(d.cx, d.cy); x.rotate(d.rot * Math.PI / 180);
    var h = d.w / d.ar; x.drawImage(d.img, -d.w / 2, -h / 2, d.w, h); x.restore();
  }
  function paint(ctx, view, hex, k, d, guide) {
    ctx.clearRect(0, 0, TW, TH);
    ctx.drawImage(base(view, hex, k), 0, 0);
    if (d && d.img) {
      tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, TW, TH);
      drawDesign(tx, d);
      tx.globalCompositeOperation = 'multiply'; tx.drawImage(T[view].mul, 0, 0);      // desain ikut lipatan kain
      tx.globalCompositeOperation = 'destination-in'; drawDesign(tx, d); tx.drawImage(T[view].mask, 0, 0);
      tx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.96; ctx.drawImage(tmp, 0, 0); ctx.globalAlpha = 1;
    }
    if (guide && d && d.img) {
      var h = d.w / d.ar, g = luma(hex) > 0.55 ? '#141414' : '#FFFFFF';
      ctx.save(); ctx.translate(d.cx, d.cy); ctx.rotate(d.rot * Math.PI / 180);
      ctx.setLineDash([12, 9]); ctx.lineWidth = 3; ctx.strokeStyle = g; ctx.globalAlpha = 0.75;
      ctx.strokeRect(-d.w / 2 - 8, -h / 2 - 8, d.w + 16, h + 16); ctx.restore();
    }
  }

  /* ---------- data ---------- */
  var FABS = [
    { id: '30s', gsm: '±140–160 gsm', gsmPdf: '140-160 gsm', k: 1.2, d: 'Tipis, ringan, dan adem. Cocok untuk kaos harian dan kaos event.' },
    { id: '24s', gsm: '±170–190 gsm', gsmPdf: '170-190 gsm', k: 1, d: 'Ketebalan standar distro. Paling sering dipilih.' },
    { id: '20s', gsm: '±190–220 gsm', gsmPdf: '190-220 gsm', k: 0.88, d: 'Tebal dan lebih kaku. Jatuhnya rapi untuk potongan oversize.' },
    { id: '16s', gsm: '±230–260 gsm', gsmPdf: '230-260 gsm', k: 0.76, d: 'Heavyweight. Paling tebal, tampak boxy dan kokoh.' }
  ];
  var PALETTE = [
    ['Netral', [['Putih', '#FFFFFF'], ['Broken White', '#F4EFE4'], ['Cream', '#EADBC0'], ['Abu Muda', '#C9CBCD'], ['Abu Misty', '#A7A9AC'], ['Abu Tua', '#6D6E71'], ['Charcoal', '#3E3F41'], ['Hitam', '#141414']]],
    ['Earth tone', [['Khaki', '#C9B79C'], ['Mocca', '#A88B6E'], ['Coklat Susu', '#8B6B4E'], ['Coklat Tua', '#4B3324'], ['Terracotta', '#B5573A'], ['Bata', '#8E3B2A'], ['Olive', '#6B6B3A'], ['Army', '#4A5137']]],
    ['Merah & pink', [['Merah Cabe', '#D9322A'], ['Merah Hati', '#A61E22'], ['Maroon', '#6E1423'], ['Burgundy', '#4E1320'], ['Salem', '#F2A58E'], ['Dusty Pink', '#D8A4A4'], ['Pink Baby', '#F6C7D3'], ['Fuchsia', '#D61F6E']]],
    ['Kuning & oranye', [['Butter', '#F4E3A8'], ['Kuning Lemon', '#F7E26B'], ['Kuning Kenari', '#F5B700'], ['Mustard', '#C99A1E'], ['Emas', '#B8923A'], ['Peach', '#F7C59F'], ['Oranye', '#F27A1A'], ['Karamel', '#B5651D']]],
    ['Hijau', [['Mint', '#B7E1CD'], ['Sage', '#9DB09A'], ['Hijau Stabilo', '#C6E33A'], ['Hijau Fuji', '#1E8B4C'], ['Hijau Tosca', '#1F9E9A'], ['Emerald', '#0E6B50'], ['Lumut', '#58683C'], ['Hijau Botol', '#0F4D3A']]],
    ['Biru & ungu', [['Biru Langit', '#9CC9EA'], ['Biru Muda', '#5FA8E0'], ['Biru Elektrik', '#1E63D0'], ['Biru Benhur', '#1F3FBF'], ['Navy', '#1B2A4E'], ['Dongker', '#101A33'], ['Lilac', '#C3B1E1'], ['Ungu', '#5B2E91']]]
  ];
  var PRESETS = {
    front: [{ n: 'Dada tengah', cx: 496, cy: 330, w: 300 }, { n: 'Dada kiri', cx: 630, cy: 285, w: 120 }, { n: 'Dada kanan', cx: 362, cy: 285, w: 120 }, { n: 'Tengah besar', cx: 496, cy: 450, w: 400 }],
    back: [{ n: 'Punggung besar', cx: 496, cy: 420, w: 400 }, { n: 'Punggung atas', cx: 496, cy: 250, w: 260 }, { n: 'Tengkuk', cx: 496, cy: 150, w: 110 }]
  };
  var VIEW_NAME = { front: 'Depan', back: 'Belakang' };

  /* ---------- studio di panggung utama: kaos di pembuka adalah mockup yang diatur langsung ---------- */
  var DISC = { '#D9322A': '#F4EFE4', '#1F3FBF': '#F5B700', '#F5B700': '#1F3FBF', '#9DB09A': '#F4EFE4', '#0F4D3A': '#F29BBF' };
  function discFor(hex) {
    if (DISC[hex]) return DISC[hex];
    var c = rgb(hex), r = rgb('#D9322A');
    return Math.abs(c[0] - r[0]) + Math.abs(c[1] - r[1]) + Math.abs(c[2] - r[2]) < 170 ? '#F4EFE4' : '#D9322A';
  }
  var S = { view: 'front', hex: '#F4EFE4', cname: 'Broken White', fab: 1, designs: { front: null, back: null }, orig: { front: '', back: '' } };
  var WM = {}, CV = {}, CTX = {}, DH = {}, dirty = { front: true, back: true }, raf = 0, lazy = 0, stage = null, lock = false;
  var TABS = ['warna', 'desain', 'bahan'];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wmFor(hex) { return luma(hex) > 0.55 ? WM.red : WM.cream; }
  function cur() { return S.designs[S.view]; }
  function status(id, msg) { $(id).textContent = msg; }
  function cmOf(view, w) { return Math.round(w / BODY[view] * CHEST_CM); }
  function sideName(v) { return tl(VIEW_NAME[v]).toLowerCase(); }
  function cn(name) { return tl(name); }

  /* bingkai pegangan di atas desain: digeser dengan jari atau kursor, kancing di sudut untuk ukuran */
  function placeHandle(v) {
    var d = S.designs[v], el = DH[v], has = !!(d && d.img);
    el.hidden = !has; if (!has) return;
    /* kotak tegak yang membungkus desain (tanpa transform, supaya tetap bisa disentuh di dalam panggung 3D) */
    var h = d.w / d.ar, a = d.rot * Math.PI / 180, co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a));
    var bw = d.w * co + h * si, bh = d.w * si + h * co;
    el.style.left = ((d.cx - bw / 2) / TW * 100) + '%'; el.style.top = ((d.cy - bh / 2) / TH * 100) + '%';
    el.style.width = (bw / TW * 100) + '%'; el.style.height = (bh / TH * 100) + '%';
  }
  function paintView(v) { dirty[v] = false; paint(CTX[v], v, S.hex, FABS[S.fab].k, S.designs[v], false); placeHandle(v); }
  function render(v) {
    if (v) dirty[v] = true; else dirty.front = dirty.back = true;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      if (dirty[S.view]) paintView(S.view);
      clearTimeout(lazy);
      lazy = setTimeout(function () { ['front', 'back'].forEach(function (s) { if (dirty[s]) paintView(s); }); }, 160);
    });
  }
  function showTab(t) {
    TABS.forEach(function (n) {
      var on = n === t, b = $('tab-' + n);
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; $('tp-' + n).hidden = !on;
    });
  }
  function syncSummary() {
    var f = FABS[S.fab];
    $('dock-sum').textContent = 'Cotton combed ' + f.id + ' · ' + cn(S.cname) + ' ' + S.hex;
  }
  function syncNumbers() {
    var d = cur(); if (!d || !d.img) return;
    $('d-size').value = Math.round(d.w); $('d-rot').value = Math.round(d.rot);
    $('d-size-out').textContent = tr('kira-kira ', 'approx. ') + cmOf(S.view, d.w) + ' cm'; $('d-rot-out').textContent = Math.round(d.rot) + '°';
  }
  function syncDesignUI() {
    var d = cur(), has = !!(d && d.img);
    $('d-tools').hidden = !has;
    $('d-side').textContent = sideName(S.view);
    $('d-name').textContent = has ? (d.example ? tr('Contoh: logo wepeka. Unggah desain Anda untuk menggantinya.', 'Example: the wepeka logo. Upload your design to replace it.') : d.name)
      : (S.orig[S.view] ? S.orig[S.view] + tr(' (tanpa pratinjau)', ' (no preview)') : tr('Belum ada desain di sisi ' + sideName(S.view) + '.', 'No design on the ' + sideName(S.view) + ' yet.'));
    syncNumbers(); syncSummary();
  }
  function buildPresets() {
    var box = $('d-presets'); box.textContent = '';
    PRESETS[S.view].forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.id = 'preset-' + S.view + '-' + i; b.textContent = tl(p.n);
      b.addEventListener('click', function () { var c = cur(); if (!c) return; c.cx = p.cx; c.cy = p.cy; c.w = p.w; c.rot = 0; syncDesignUI(); render(S.view); });
      box.appendChild(b);
    });
  }
  function setView(v) {
    S.view = v;
    if (dirty[v]) paintView(v);
    $('hero-flip').classList.toggle('is-back', v === 'back');
    ['front', 'back'].forEach(function (s) {
      var on = s === v;
      $('side-' + s).classList.toggle('is-off', !on); DH[s].tabIndex = on ? 0 : -1;
      $('v-' + s).setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    buildPresets(); syncDesignUI();
  }
  function setColor(hex, name) {
    S.hex = hex; S.cname = name;
    var disc = discFor(hex);
    $('hero-disc').style.setProperty('--disc', disc); $('hero-disc').style.setProperty('--disc-edge', shade(disc, -0.4));
    $('hero-tag').style.setProperty('--tagc', hex); $('hero-cname').textContent = cn(name); $('hero-chex').textContent = hex;
    stage.style.setProperty('--gc', luma(hex) > 0.55 ? '#141414' : '#FFFFFF');
    /* latar pembuka ikut warna kaos; warna gelap dicerahkan supaya tetap terlihat sebagai cahaya */
    $('studio').style.setProperty('--amb', luma(hex) < 0.28 ? shade(hex, 0.42) : hex);
    if (ready) { var pu = $('hero-pulse'); pu.classList.remove('go'); void pu.offsetWidth; pu.classList.add('go'); }
    $('c-pick').value = hex.toLowerCase(); $('c-hex-in').value = hex;
    document.querySelectorAll('.csw').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-hex') === hex ? 'true' : 'false'); });
    ['front', 'back'].forEach(function (v) { var d = S.designs[v]; if (d && d.example) d.img = wmFor(hex); });
    syncSummary(); render();
  }
  function setFab(i) {
    S.fab = i;
    document.querySelectorAll('.fab').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    $('fab-desc').textContent = 'Cotton combed ' + FABS[i].id + ' · ' + FABS[i].gsm + '. ' + tl(FABS[i].d);
    syncSummary(); render();
  }
  function handleFile(file) {
    if (!file) return;
    var v = S.view;
    showTab('desain');
    if (!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)) {
      S.orig[v] = file.name; syncDesignUI();
      var ext = (file.name.split('.').pop() || '').toUpperCase();
      status('d-status', tr('Format ' + (ext || 'INI') + ' belum bisa ditampilkan di kaos. Unggah versi PNG atau JPG untuk pratinjau.', (ext || 'This') + ' files can\'t be shown on the T-shirt yet. Upload a PNG or JPG version for the preview.'));
      return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var nw = im.naturalWidth || 600, nh = im.naturalHeight || 600, p = PRESETS[v][0];
        S.designs[v] = { img: im, name: file.name, ar: nw / nh, w: p.w, cx: p.cx, cy: p.cy, rot: 0, pw: nw, ph: nh, example: false };
        S.orig[v] = file.name;
        status('d-status', tr('Desain terpasang di sisi ' + sideName(v) + '. Seret di kaos untuk memindahkan.', 'Design placed on the ' + sideName(v) + '. Drag it on the T-shirt to move it.'));
        stage.classList.add('is-edit');
        syncDesignUI(); render(v);
      };
      im.onerror = function () { status('d-status', tr('File tidak bisa dibaca sebagai gambar. Coba PNG atau JPG.', 'The file can\'t be read as an image. Try a PNG or JPG.')); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function bindHandle(v) {
    var el = DH[v], knob = el.querySelector('.dh-knob'), g = null;
    el.addEventListener('pointerdown', function (e) {
      var d = S.designs[v]; if (!d || !d.img || v !== S.view) return;
      e.preventDefault(); el.focus({ preventScroll: true });
      stage.classList.add('is-edit', 'is-drag'); lock = true;
      if (e.target === knob) {
        var r = el.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2;
        g = { k: 1, mx: mx, my: my, d0: Math.max(12, Math.hypot(e.clientX - mx, e.clientY - my)), w: d.w };
      } else {
        g = { k: 0, x: e.clientX, y: e.clientY, cx: d.cx, cy: d.cy, s: TW / CV[v].getBoundingClientRect().width };
      }
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (!g) return; var d = S.designs[v]; if (!d) return;
      if (g.k) d.w = clamp(g.w * Math.hypot(e.clientX - g.mx, e.clientY - g.my) / g.d0, 60, 560);
      else { d.cx = clamp(g.cx + (e.clientX - g.x) * g.s, 120, TW - 120); d.cy = clamp(g.cy + (e.clientY - g.y) * g.s, 60, TH - 60); }
      syncNumbers(); if (g.k) syncSummary(); render(v);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (!g) return; g = null; lock = false; stage.classList.remove('is-drag'); }); });
    el.addEventListener('keydown', function (e) {
      var d = S.designs[v]; if (!d || !d.img) return;
      var st = e.shiftKey ? 24 : 8, k = e.key;
      if (k === 'ArrowLeft') d.cx -= st; else if (k === 'ArrowRight') d.cx += st; else if (k === 'ArrowUp') d.cy -= st; else if (k === 'ArrowDown') d.cy += st;
      else if (k === '+' || k === '=') d.w += 12; else if (k === '-' || k === '_') d.w -= 12; else return;
      e.preventDefault();
      d.cx = clamp(d.cx, 120, TW - 120); d.cy = clamp(d.cy, 60, TH - 60); d.w = clamp(d.w, 60, 560);
      stage.classList.add('is-edit'); syncNumbers(); syncSummary(); render(v);
    });
  }
  function stageTilt() {
    if (!fine || reduced) return;
    var t = $('hero-tilt');
    stage.addEventListener('pointermove', function (e) {
      if (lock) return;
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      t.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); t.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', function () { if (lock) return; t.style.removeProperty('--ry'); t.style.removeProperty('--rx'); });
  }
  function initStudio() {
    stage = $('stage');
    ['front', 'back'].forEach(function (v) { CV[v] = $('cv-' + v); CTX[v] = CV[v].getContext('2d'); DH[v] = $('dh-' + v); bindHandle(v); });
    document.addEventListener('pointerdown', function (e) { if (!(e.target.closest && e.target.closest('.dh'))) stage.classList.remove('is-edit'); });
    /* tab */
    TABS.forEach(function (n, i) {
      $('tab-' + n).addEventListener('click', function () { showTab(n); });
      $('tab-' + n).addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' ? TABS[(i + 1) % 3] : e.key === 'ArrowLeft' ? TABS[(i + 2) % 3] : null;
        if (!to) return; e.preventDefault(); showTab(to); $('tab-' + to).focus();
      });
    });
    /* bahan */
    FABS.forEach(function (f, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fab'; b.id = 'fab-' + f.id; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="fab-n">' + f.id + '</span><span class="fab-g">' + esc(f.gsm) + '</span><span class="fab-bars" aria-hidden="true">' +
        [0, 1, 2, 3].map(function (j) { return '<i' + (j <= i ? ' class="on"' : '') + '></i>'; }).join('') + '</span>';
      b.addEventListener('click', function () { setFab(i); });
      $('fabs').appendChild(b);
    });
    /* warna: satu kelompok per baris (8 warna) */
    PALETTE.forEach(function (g, gi) {
      g[1].forEach(function (c, ci) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'csw'; b.id = 'csw-' + gi + '-' + ci; b.style.setProperty('--c', c[1]); b.style.setProperty('--i', gi * 8 + ci);
        b.setAttribute('data-hex', c[1]); b.setAttribute('data-name', c[0]); b.setAttribute('aria-label', cn(c[0]) + ' ' + c[1]); b.title = cn(c[0]) + ' ' + c[1]; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { status('c-status', ''); setColor(c[1], c[0]); });
        $('palette').appendChild(b);
      });
    });
    var pickRaf = 0;
    $('c-pick').addEventListener('input', function (e) {
      var h = normHex(e.target.value); if (!h) return;
      if (pickRaf) cancelAnimationFrame(pickRaf);
      pickRaf = requestAnimationFrame(function () { setColor(h, 'Warna custom'); });
    });
    function applyHex() {
      var h = normHex($('c-hex-in').value);
      if (!h) { status('c-status', tr('Kode warna harus 6 digit heksadesimal, misalnya #1F3FBF.', 'The color code must be 6 hexadecimal digits, for example #1F3FBF.')); return; }
      status('c-status', ''); setColor(h, 'Warna custom');
    }
    $('c-hex-go').addEventListener('click', applyHex);
    $('c-hex-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyHex(); } });
    /* sisi kaos */
    $('v-front').addEventListener('click', function () { setView('front'); });
    $('v-back').addEventListener('click', function () { setView('back'); });
    /* unggah dan jatuhkan file ke kaos */
    $('d-file').addEventListener('change', function (e) { handleFile(e.target.files && e.target.files[0]); e.target.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { stage.addEventListener(t, function (e) { e.preventDefault(); stage.classList.add('drop'); }); });
    ['dragleave', 'drop'].forEach(function (t) { stage.addEventListener(t, function (e) { e.preventDefault(); stage.classList.remove('drop'); }); });
    stage.addEventListener('drop', function (e) { handleFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
    $('d-remove').addEventListener('click', function () {
      S.designs[S.view] = null; S.orig[S.view] = ''; status('d-status', tr('Desain di sisi ' + sideName(S.view) + ' dihapus.', 'Design on the ' + sideName(S.view) + ' removed.')); syncDesignUI(); render(S.view);
    });
    [['d-size', 'w'], ['d-rot', 'rot']].forEach(function (p) {
      $(p[0]).addEventListener('input', function (e) { var d = cur(); if (!d) return; d[p[1]] = +e.target.value; syncNumbers(); syncSummary(); render(S.view); });
    });
    /* form pesanan */
    initOrder(); $('mock-dl').addEventListener('click', downloadMockup);
    $('brief-form').addEventListener('submit', function (e) { e.preventDefault(); downloadPdf(); });
    $('brief-copy').addEventListener('click', copyBrief);
    $('brief-wa').addEventListener('click', function () {
      this.href = 'https://wa.me/6289697066367?text=' + encodeURIComponent(briefText(briefData()));
      status('brief-status', tr('Ringkasan pesanan sudah terisi di chat WhatsApp. Lampirkan juga PDF brief dan file desain asli.', 'Your order summary is filled in on the WhatsApp chat. Attach the brief PDF and the original design file too.'));
    });
    /* keadaan awal: logo wepeka sebagai contoh di dada dan tengkuk */
    var im = wmFor(S.hex), ar = im.naturalWidth / im.naturalHeight;
    S.designs.front = { img: im, name: 'Contoh', ar: ar, w: 300, cx: 496, cy: 330, rot: 0, example: true };
    S.designs.back = { img: im, name: 'Contoh', ar: ar, w: 170, cx: 496, cy: 170, rot: 0, example: true };
    setFab(1); setColor(S.hex, S.cname); setView('front');
    paintView('front'); paintView('back');
    stageTilt();
    /* gelombang kecil di palet saat pertama tampil, tanda bahwa warnanya bisa ditekan */
    var pal = $('palette'); pal.classList.add('wave'); setTimeout(function () { pal.classList.remove('wave'); }, 2600);
    function toDock(t) { showTab(t); $('dock').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }); $('tab-' + t).focus({ preventScroll: true }); }
    $('g-warna').addEventListener('click', function () { toDock('warna'); });
    $('g-desain').addEventListener('click', function () { toDock('desain'); });
  }

  /* ---------- form pesanan dan brief: berdiri sendiri, tidak mengambil apa pun dari simulasi kaos ---------- */
  var LEAD = '21 hari kerja, terhitung setelah deal kesepakatan';
  var MIN_QTY = 12;
  var SIZES = [['XS', 'q-xs'], ['S', 'q-s'], ['M', 'q-m'], ['L', 'q-l'], ['XL', 'q-xl'], ['XXL', 'q-xxl']];
  var O = { front: null, back: null };              // file desain yang diunggah di form
  function qty() { return SIZES.map(function (s) { return [s[0], Math.max(0, parseInt($(s[1]).value, 10) || 0)]; }); }
  function total() {
    var t = qty().reduce(function (a, q) { return a + q[1]; }, 0);
    $('q-total').textContent = t + ' pcs'; setT('t-total', t ? t + ' pcs' : tr('Belum diisi', 'Not filled in yet'));
    syncProg(t);
    return t;
  }
  function hexIn(s) { var m = /#[0-9a-fA-F]{6}(?![0-9a-fA-F])/.exec(s || ''); return m ? m[0].toUpperCase() : null; }
  /* isi baris ringkasan; baris yang berubah berdenyut sebentar supaya terlihat ikut berganti */
  function setT(id, txt) {
    var el = $(id); if (el.textContent === txt) return;
    var first = !el.textContent; el.textContent = txt;
    if (first || reduced) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  function syncProg(t) {
    var have = [$('f-nama').value.trim(), $('f-wa').value.trim(), $('o-item').value, $('o-bahan').value, $('o-warna').value.trim(), t >= MIN_QTY];
    var names = LANG === 'en' ? ['name', 'WhatsApp number', 'item', 'fabric', 'color', 'at least ' + MIN_QTY + ' pcs'] : ['nama', 'nomor WhatsApp', 'item', 'bahan', 'warna', 'jumlah minimal ' + MIN_QTY + ' pcs'];
    var miss = names.filter(function (_, i) { return !have[i]; }), n = have.length - miss.length;
    $('prog-fill').style.setProperty('--v', (n / have.length).toFixed(3)); $('prog-bar').setAttribute('aria-valuenow', n);
    $('prog-out').textContent = n + ' / ' + have.length;
    $('prog-hint').textContent = miss.length ? tr('Belum diisi: ', 'Still missing: ') + miss.join(', ') + '.'
      : tr('Brief lengkap. Unduh PDF, lalu kirim ke admin lewat WhatsApp.', 'Brief complete. Download the PDF, then send it to our admin via WhatsApp.');
    $('brief-pdf').classList.toggle('ready', !miss.length);
  }
  function syncOrder() {
    var it = $('o-item').value, bh = $('o-bahan').value, w = $('o-warna').value.trim(), hx = hexIn(w), none = tr('Belum dipilih', 'Not chosen yet');
    setT('t-item', it ? tl(it) : none); setT('t-bahan', bh ? tl(bh) : none);
    $('t-chip').hidden = !hx; if (hx) $('t-chip').style.background = hx;
    setT('t-warna', w || tr('Belum diisi', 'Not filled in yet'));
    [['front', 'depan'], ['back', 'belakang']].forEach(function (p) {
      var d = O[p[0]];
      setT('t-' + p[1], d ? d.name : tr('Belum ada desain', 'No design yet'));
      $('o-' + p[0] + '-name').textContent = d ? d.name : tr('Belum ada file', 'No file yet'); $('o-' + p[0] + '-x').hidden = !d;
    });
    total();
  }
  function orderFile(v, file) {
    if (!file) return;
    var d = { name: file.name, img: null, pw: 0, ph: 0 }; O[v] = d; syncOrder();
    if (!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)) return;
    var fr = new FileReader();
    fr.onload = function () { var im = new Image(); im.onload = function () { if (O[v] !== d) return; d.img = im; d.pw = im.naturalWidth || 600; d.ph = im.naturalHeight || 600; }; im.src = fr.result; };
    fr.readAsDataURL(file);
  }
  function initOrder() {
    SIZES.forEach(function (s) { $(s[1]).addEventListener('input', total); });
    ['o-item', 'o-bahan'].forEach(function (id) { $(id).addEventListener('change', syncOrder); });
    $('o-warna').addEventListener('input', syncOrder);
    ['f-nama', 'f-wa'].forEach(function (id) { $(id).addEventListener('input', total); });
    $('o-warna-pick').addEventListener('input', function (e) { $('o-warna').value = e.target.value.toUpperCase(); syncOrder(); });
    ['front', 'back'].forEach(function (v) {
      $('o-' + v).addEventListener('change', function (e) { orderFile(v, e.target.files && e.target.files[0]); e.target.value = ''; });
      $('o-' + v + '-x').addEventListener('click', function () { O[v] = null; syncOrder(); });
    });
    syncOrder();
  }
  function designLine(v) {
    var d = O[v];
    return d ? d.name + (d.img ? ' (' + d.pw + ' x ' + d.ph + ' px)' : ' (file tanpa pratinjau)') : 'Tidak ada';
  }
  function briefData() {
    var now = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    return {
      no: 'WA-' + String(now.getFullYear()).slice(2) + p(now.getMonth() + 1) + p(now.getDate()) + '-' + p(now.getHours()) + p(now.getMinutes()),
      date: p(now.getDate()) + '/' + p(now.getMonth() + 1) + '/' + now.getFullYear(),
      nama: $('f-nama').value.trim(), wa: $('f-wa').value.trim(), catatan: $('f-catatan').value.trim(),
      item: $('o-item').value, bahan: $('o-bahan').value, warna: $('o-warna').value.trim(), qty: qty(), total: total()
    };
  }
  function briefText(b) {
    return ['BRIEF PESANAN wepeka.apparel', 'No. ' + b.no + ' | ' + b.date, '',
      'Klien/brand: ' + (b.nama || '-'), 'WhatsApp: ' + (b.wa || '-'), 'Item: ' + (b.item || '-'),
      'Bahan: ' + (b.bahan || '-'), 'Warna kain: ' + (b.warna || '-'),
      'Desain depan: ' + designLine('front'), 'Desain belakang: ' + designLine('back'),
      'Jumlah: ' + b.qty.map(function (q) { return q[0] + ' ' + q[1]; }).join(', ') + ' | total ' + b.total + ' pcs',
      'Estimasi pengerjaan: ' + LEAD, 'Catatan: ' + (b.catatan || '-')].join('\n');
  }
  function copyBrief() {
    var text = briefText(briefData()), ta = $('brief-text');
    ta.value = text; ta.hidden = false;
    function fallback() { ta.focus(); ta.select(); status('brief-status', tr('Ringkasan ada di kotak di bawah. Salin, lalu tempel di WhatsApp.', 'The summary is in the box below. Copy it, then paste it into WhatsApp.')); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { status('brief-status', tr('Ringkasan disalin. Tempel di WhatsApp untuk admin wepeka.', 'Summary copied. Paste it into WhatsApp for the wepeka admin.')); }, fallback);
    } else fallback();
  }
  function L1(s) { return String(s).replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, '?'); }
  /* gambar simulasi untuk diunduh: apa yang tampak di kaos, depan atau belakang */
  function shot(view) {
    var full = mk(TW, TH);
    paint(full.getContext('2d'), view, S.hex, FABS[S.fab].k, S.designs[view], false);
    var c = mk(800, 806), x = c.getContext('2d');
    var g = x.createRadialGradient(400, 240, 40, 400, 400, 620); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E6E1D6');
    x.fillStyle = g; x.fillRect(0, 0, 800, 806);
    var sh = x.createRadialGradient(400, 770, 4, 400, 770, 300); sh.addColorStop(0, 'rgba(0,0,0,.3)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    x.save(); x.scale(1, 0.09); x.fillStyle = sh; x.beginPath(); x.arc(400, 770 / 0.09, 300, 0, Math.PI * 2); x.fill(); x.restore();
    x.drawImage(full, 30, 20, 740, 745);
    return c;
  }
  function downloadMockup() {
    var c = mk(1600, 866), x = c.getContext('2d');
    x.fillStyle = '#E6E1D6'; x.fillRect(0, 0, 1600, 866);
    x.drawImage(shot('front'), 0, 0); x.drawImage(shot('back'), 800, 0);
    x.fillStyle = '#141414'; x.font = '700 24px Montserrat, Arial, sans-serif'; x.textBaseline = 'middle';
    x.fillText('wepeka.apparel  |  Cotton combed ' + FABS[S.fab].id + '  |  ' + cn(S.cname) + ' ' + S.hex, 30, 836);
    status('mock-status', tr('Menyiapkan gambar…', 'Preparing the image…'));
    c.toBlob(function (blob) {
      if (!blob) { status('mock-status', tr('Gambar tidak bisa dibuat. Coba lagi.', 'The image could not be created. Try again.')); return; }
      window.__lastMock = { size: blob.size };
      saveFile(blob, 'mockup-wepeka-apparel.jpg').then(function (r) {
        status('mock-status', r === 'saved' ? tr('Mockup tersimpan. Gambar ini hanya gambaran; brief pesanan diisi di Form pesanan.', 'Mockup saved. This image is only a preview; the order brief is filled in on the Order form.')
          : r === 'declined' ? tr('Unduhan dibatalkan.', 'Download cancelled.')
          : tr('Unduhan tidak tersedia di tampilan ini.', 'Downloads aren\'t available in this view.'));
      });
    }, 'image/jpeg', 0.92);
  }
  function art(d) {
    var m = Math.min(1, 1200 / Math.max(d.pw, d.ph)), c = mk(Math.max(1, Math.round(d.pw * m)), Math.max(1, Math.round(d.ph * m)));
    c.getContext('2d').drawImage(d.img, 0, 0, c.width, c.height);
    return { url: c.toDataURL('image/png'), w: c.width, h: c.height };
  }
  var logoUrl = null;
  function buildPdf(b) {
    var J = window.jspdf && window.jspdf.jsPDF; if (!J) throw new Error('nolib');
    var doc = new J({ unit: 'mm', format: 'a4' }), red = [217, 50, 42], ink = [20, 20, 20], grey = [96, 90, 82];
    function head(title) {
      doc.setFillColor(red[0], red[1], red[2]); doc.rect(0, 0, 210, 32, 'F');
      if (logoUrl) doc.addImage(logoUrl, 'PNG', 14, 7.5, 48.3, 17, 'logo', 'FAST');
      doc.setTextColor(244, 239, 228); doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text(title, 196, 15, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(L1('No. ' + b.no + '  ·  ' + b.date), 196, 22, { align: 'right' });
    }
    function label(t, x, y) { doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(grey[0], grey[1], grey[2]); doc.text(t.toUpperCase(), x, y, { charSpace: 0.5 }); }
    function value(t, x, y, w) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(ink[0], ink[1], ink[2]); var lines = doc.splitTextToSize(L1(t), w); doc.text(lines, x, y); return lines.length; }
    head('BRIEF PESANAN');
    var y = 46, n1, n2;
    label('Klien / brand', 14, y); n1 = value(b.nama || '-', 14, y + 5, 88); label('WhatsApp', 108, y); n2 = value(b.wa || '-', 108, y + 5, 88); y += 10 + Math.max(n1, n2) * 4.6;
    label('Item', 14, y); n1 = value(b.item || '-', 14, y + 5, 88); label('Bahan', 108, y); n2 = value(b.bahan || '-', 108, y + 5, 88); y += 10 + Math.max(n1, n2) * 4.6;
    label('Warna kain', 14, y);
    var hx = hexIn(b.warna), x0 = 14;
    if (hx) { var c = rgb(hx); doc.setFillColor(c[0], c[1], c[2]); doc.setDrawColor(20, 20, 20); doc.setLineWidth(0.3); doc.rect(14, y + 1.8, 7, 4.6, 'FD'); x0 = 23.5; }
    n1 = value(b.warna || '-', x0, y + 5.4, hx ? 78 : 88); label('Estimasi pengerjaan', 108, y); n2 = value(LEAD, 108, y + 5, 88); y += 10 + Math.max(n1, n2) * 4.6;
    label('Desain depan', 14, y); n1 = value(designLine('front'), 14, y + 5, 88); label('Desain belakang', 108, y); n2 = value(designLine('back'), 108, y + 5, 88); y += 10 + Math.max(n1, n2) * 4.6;
    /* ukuran */
    label('Jumlah per ukuran', 14, y); y += 3;
    var nq = b.qty.length, cw = 182 / (nq + 1); doc.setLineWidth(0.3); doc.setDrawColor(20, 20, 20);
    b.qty.concat([['Total', b.total]]).forEach(function (q, i) {
      var x = 14 + i * cw, last = i === nq;
      doc.setFillColor(last ? red[0] : 244, last ? red[1] : 239, last ? red[2] : 228); doc.rect(x, y, cw, 7, 'FD'); doc.rect(x, y + 7, cw, 9);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(last ? 244 : 20, last ? 239 : 20, last ? 228 : 20); doc.text(String(q[0]), x + cw / 2, y + 4.8, { align: 'center' });
      doc.setFontSize(11); doc.setTextColor(20, 20, 20); doc.text(String(q[1]), x + cw / 2, y + 13, { align: 'center' });
    });
    y += 24;
    label('Catatan', 14, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(20, 20, 20);
    doc.text(doc.splitTextToSize(L1(b.catatan || '-'), 182).slice(0, 22), 14, y + 5);
    /* kaki */
    doc.setDrawColor(red[0], red[1], red[2]); doc.setLineDashPattern([1.6, 1.2], 0); doc.line(14, 272, 196, 272); doc.setLineDashPattern([], 0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(grey[0], grey[1], grey[2]);
    doc.text(doc.splitTextToSize('Kirim PDF ini bersama file desain asli ke admin wepeka.apparel lewat WhatsApp 0896-9706-6367. Minimal pemesanan ' + MIN_QTY + ' pcs untuk tiap desain. Warna di layar bisa berbeda dari warna kain; warna akhir mengikuti kartu warna kain.', 182), 14, 277);
    /* halaman file desain */
    var arts = ['front', 'back'].filter(function (v) { return O[v] && O[v].img; });
    if (arts.length) {
      doc.addPage(); head('FILE DESAIN');
      var top = 40, boxH = arts.length > 1 ? 108 : 200;
      arts.forEach(function (v, i) {
        var d = O[v], a = art(d), y0 = top + i * (boxH + 16), sc = Math.min(182 / a.w, boxH / a.h), w = a.w * sc, h = a.h * sc;
        label('Desain ' + VIEW_NAME[v].toLowerCase() + ' · ' + L1(d.name) + ' · ' + d.pw + ' x ' + d.ph + ' px', 14, y0);
        doc.setFillColor(232, 228, 220); doc.rect(14, y0 + 3, 182, boxH, 'F');
        doc.addImage(a.url, 'PNG', 14 + (182 - w) / 2, y0 + 3 + (boxH - h) / 2, w, h, undefined, 'FAST');
      });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(grey[0], grey[1], grey[2]);
      doc.text('Gambar di atas adalah pratinjau. Untuk produksi, kirim file asli beresolusi tinggi (PNG, PDF, AI, atau CDR).', 14, 285);
    }
    return doc.output('blob');
  }
  function saveFile(blob, filename) {
    if (window.claude && typeof window.claude.use === 'function') {
      return window.claude.use('downloads').then(function (dl) {
        if (!dl) return 'unavailable';
        return dl.save({ filename: filename, data: blob }).then(function () { return 'saved'; }, function (e) { return (e && e.code) || 'unavailable'; });
      });
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    return Promise.resolve('saved');
  }
  var busy = false;
  function downloadPdf() {
    if (busy) return;
    var b = briefData();
    if (!b.nama) { status('brief-status', tr('Isi nama atau brand dulu.', 'Enter your name or brand first.')); $('f-nama').focus(); return; }
    if (!b.item) { status('brief-status', tr('Pilih item dulu.', 'Choose an item first.')); $('o-item').focus(); return; }
    if (!b.total) { status('brief-status', tr('Isi jumlah pesanan minimal di satu ukuran.', 'Enter a quantity for at least one size.')); $('q-m').focus(); return; }
    if (b.total < MIN_QTY) { status('brief-status', tr('Minimal pemesanan ' + MIN_QTY + ' pcs untuk tiap desain. Jumlah Anda sekarang ' + b.total + ' pcs.', 'The minimum order is ' + MIN_QTY + ' pcs per design. Your current quantity is ' + b.total + ' pcs.')); $('q-m').focus(); return; }
    busy = true; status('brief-status', tr('Menyiapkan PDF…', 'Preparing the PDF…'));
    var blob;
    try { blob = buildPdf(b); } catch (e) { busy = false; status('brief-status', tr('PDF tidak bisa dibuat di tampilan ini. Pakai tombol Salin ringkasan.', 'The PDF can\'t be created in this view. Use the Copy summary button.')); return; }
    window.__lastBrief = { size: blob.size, name: 'brief-wepeka-apparel-' + b.no + '.pdf' };
    saveFile(blob, 'brief-wepeka-apparel-' + b.no + '.pdf').then(function (r) {
      busy = false;
      status('brief-status', r === 'saved' ? tr('PDF brief tersimpan. Kirim ke admin wepeka lewat WhatsApp bersama file desain asli.', 'Brief PDF saved. Send it to the wepeka admin via WhatsApp with the original design file.')
        : r === 'declined' ? tr('Unduhan dibatalkan.', 'Download cancelled.')
        : r === 'rate_limited' ? tr('Masih ada permintaan unduh yang terbuka. Tunggu sebentar, lalu coba lagi.', 'A download request is still open. Wait a moment, then try again.')
        : tr('Unduhan tidak tersedia di tampilan ini. Pakai tombol Salin ringkasan.', 'Downloads aren\'t available in this view. Use the Copy summary button.'));
    });
  }

  /* ---------- cincin 3D ---------- */
  /* tiap kartu punya huruf dan pakaian sesuai dunianya: hangat untuk cafe, tegas untuk kampus, sporty untuk komunitas, dan seterusnya */
  var FACES = [
    { t: 'Cafe & resto', d: 'Apron, kaos kru, dan merchandise yang senada dengan tempat Anda.', k: '#4A2E21', img: 'cafe', ff: "Fraunces,Georgia,serif", fi: 'italic', fw: 600, fz: '1.8rem' },
    { t: 'Sekolah & kampus', d: 'Polo, kemeja, kaos angkatan, sampai jaket almamater.', k: '#22336B', img: 'kampus', ff: "'Zilla Slab',Rockwell,Georgia,serif", fw: 700, fz: '1.5rem', ft: 'uppercase', fl: '.05em' },
    { t: 'Komunitas', d: 'Jersey dan kaos komunitas dengan warna yang berani dan kontras.', k: '#1E8B4C', img: 'komunitas', ff: "'Barlow Condensed','Arial Narrow',Impact,sans-serif", fi: 'italic', fw: 800, fz: '2.1rem', ft: 'uppercase', fl: '.02em' },
    { t: 'Event & panitia', d: 'Kaos panitia, ID card, dan merchandise acara.', k: '#F29BBF', fg: '#141414', img: 'event', ff: "Anton,Impact,'Arial Narrow',sans-serif", fz: '1.75rem', ft: 'uppercase', fl: '.03em' },
    { t: 'Perusahaan', d: 'Kemeja batik, polo, dan seragam dengan warna brand Anda.', k: '#1B2550', img: 'perusahaan', ff: "'Playfair Display',Georgia,serif", fw: 700, fz: '1.75rem' },
    { t: 'Brand lokal', d: 'Hoodie, kaos, dan koleksi untuk label clothing Anda sendiri.', k: '#D9322A', img: 'brand', ff: "'Archivo Black','Arial Black',Impact,sans-serif", fz: '1.45rem', ft: 'uppercase', fl: '-.01em' }
  ];
  var FACE_EL = [];
  function faceText() {
    FACE_EL.forEach(function (el, i) {
      var f = FACES[i];
      el.querySelector('h3').textContent = tl(f.t); el.querySelector('p').textContent = tl(f.d);
      el.querySelector('img').alt = tr('Contoh pakaian untuk ' + f.t, 'Sample apparel for ' + tl(f.t));
    });
  }
  function relangDynamic() {
    buildPresets(); syncDesignUI();
    $('fab-desc').textContent = 'Cotton combed ' + FABS[S.fab].id + ' · ' + FABS[S.fab].gsm + '. ' + tl(FABS[S.fab].d);
    $('hero-cname').textContent = cn(S.cname);
    document.querySelectorAll('.csw').forEach(function (b) { var t = cn(b.getAttribute('data-name')) + ' ' + b.getAttribute('data-hex'); b.setAttribute('aria-label', t); b.title = t; });
    faceText();
    syncOrder();
    ['c-status', 'd-status', 'brief-status', 'mock-status'].forEach(function (id) { status(id, ''); });
  }
  function initRing() {
    var ring = $('ring'), step = 360 / FACES.length;
    FACES.forEach(function (f, i) {
      var el = document.createElement('article'); el.className = 'face';
      el.style.setProperty('--fa', (i * step) + 'deg'); el.style.setProperty('--k', f.k); if (f.fg) el.style.setProperty('--fg', f.fg);
      var h = el.style;
      h.setProperty('--ff', f.ff); h.setProperty('--fz', f.fz);
      if (f.fi) h.setProperty('--fi', f.fi); if (f.fw) h.setProperty('--fw', f.fw); if (f.ft) h.setProperty('--ft', f.ft); if (f.fl) h.setProperty('--fl', f.fl);
      el.innerHTML = '<h3></h3><p></p><div class="mini"><img alt="" width="480" height="480" loading="lazy" draggable="false"></div>';
      FACE_EL.push(el);
      el.querySelector('img').src = 'assets/wear/' + f.img + '.png';
      ring.appendChild(el);
    });
    faceText();
    var target = 0, ang = 0, hold = false, drag = null, scene = $('scene');
    function frame() {
      if (!hold && !reduced) target -= 0.1;
      ang += (target - ang) * 0.1;
      ring.style.setProperty('--a', ang.toFixed(2) + 'deg');
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    scene.addEventListener('pointerenter', function () { hold = true; });
    scene.addEventListener('pointerleave', function () { hold = false; drag = null; });
    scene.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, t: target }; hold = true; });
    scene.addEventListener('pointermove', function (e) { if (drag) target = drag.t + (e.clientX - drag.x) * 0.35; });
    scene.addEventListener('pointerup', function () { drag = null; if (!fine) hold = false; });
    scene.addEventListener('pointercancel', function () { drag = null; hold = false; });
    function snap(dir) { target = Math.round(target / step) * step + dir * step; }
    $('ring-prev').addEventListener('click', function () { snap(1); });
    $('ring-next').addEventListener('click', function () { snap(-1); });
    ['ring-prev', 'ring-next'].forEach(function (id) {
      $(id).addEventListener('pointerenter', function () { hold = true; });
      $(id).addEventListener('pointerleave', function () { hold = false; });
    });
  }

  /* ---------- portofolio: perbesar foto ---------- */
  function initLooks() {
    var lb = $('lb'), img = $('lb-img');
    if (!lb || typeof lb.showModal !== 'function') return;
    function open(fig) { var im = fig.querySelector('img'); img.src = im.currentSrc || im.src; img.alt = im.alt; lb.showModal(); }
    document.querySelectorAll('.tile').forEach(function (fig) {
      fig.addEventListener('click', function () { open(fig); });
      fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(fig); } });
    });
    lb.addEventListener('click', function () { lb.close(); });
  }

  /* ---------- gerak: muncul saat digulir, angka menghitung naik, garis progres gulir ---------- */
  function countUp(el) {
    var to = +el.getAttribute('data-n'), t0 = 0, dur = 1100;
    if (reduced || !to) return;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0'; requestAnimationFrame(step);
  }
  function initReveal() {
    document.querySelectorAll('[data-rv-kids]').forEach(function (p) {
      Array.prototype.forEach.call(p.children, function (c, i) { c.setAttribute('data-rv', ''); c.style.setProperty('--i', i); });
    });
    if (reduced || !('IntersectionObserver' in window)) return;
    ROOT.classList.add('rv-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        Array.prototype.forEach.call(e.target.querySelectorAll('[data-n]'), countUp);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('[data-rv]').forEach(function (el) { io.observe(el); });
  }
  var scrollUi = null;
  function initScrollUi() {
    var sp = $('sp'), head = document.querySelector('.head'), tick = 0;
    function upd() {
      tick = 0;
      var d = document.documentElement, max = d.scrollHeight - window.innerHeight, y = window.scrollY || d.scrollTop || 0;
      sp.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : '0'); head.classList.toggle('is-stuck', y > 40);
    }
    scrollUi = function () { if (!tick) tick = requestAnimationFrame(upd); };
    window.addEventListener('scroll', scrollUi, { passive: true }); window.addEventListener('resize', scrollUi);
    upd();
  }

  /* ---------- rak karya: kaos portofolio tergantung menyamping di rak; yang dipilih berputar menghadap kita dan bisa dibalik depan-belakang ---------- */
  var RACK = [
    { k: 'love', n: 'Made With Love', c: "Toneeto's Kitchen & Coffee", col: 'Charcoal', g: 'Love' },
    { k: 'soul', n: 'Soil To Soul', c: 'Taroma', col: 'Khaki', g: 'Soul' },
    { k: 'pride', n: 'Serve With Pride', c: "Toneeto's", col: 'Hitam', g: 'Pride' },
    { k: 'tasty', n: 'Too Tasty To Share!', c: "Toneeto's Kitchen & Coffee", col: 'Hitam', g: 'Tasty' },
    { k: 'passion', n: 'Brewed With Passion', c: 'Garvita', col: 'Hijau tua', g: 'Passion' }
  ];
  var rackI = -1, rackAuto = 0, rackTouched = false, rackFront = false;
  function fitGhost() {
    var g = $('rack-ghost'), s = g.firstElementChild, w = g.clientWidth; if (!w) return;
    g.style.setProperty('--gf', '200px');
    var f = Math.min(200 * w * 0.9 / (s.offsetWidth || 1), $('rack-hang').clientHeight * 0.62);
    g.style.setProperty('--gf', Math.max(44, f).toFixed(1) + 'px');
  }
  function rackText() {
    var it = RACK[rackI]; if (!it) return;
    $('rack-name').textContent = it.n;
    $('rack-desc').textContent = tr('Kaos oversize warna ' + it.col.toLowerCase() + ' untuk ' + it.c + '.', 'Oversize tee in ' + tl(it.col).toLowerCase() + ' for ' + it.c + '.');
    $('rack-ghost').firstElementChild.textContent = it.g;
    $('rack-side').textContent = rackFront ? tr('Tampak depan', 'Front view') : tr('Tampak belakang', 'Back view');
    $('rack-flip-t').textContent = rackFront ? tr('Lihat belakang', 'See the back') : tr('Lihat depan', 'See the front');
    fitGhost();
  }
  function rackFlip() {
    rackTouched = true; clearInterval(rackAuto);
    rackFront = !rackFront;
    var el = $('rack-hang').children[rackI]; if (el) el.classList.toggle('front', rackFront);
    rackText();
  }
  function rackSet(i, user) {
    if (user) { rackTouched = true; clearInterval(rackAuto); }
    if (i === rackI) return;
    rackI = i; rackFront = false;                     // kaos yang baru dipilih selalu memperlihatkan sablon belakang lebih dulu
    var tabs = $('rack-tabs');
    Array.prototype.forEach.call($('rack-hang').children, function (el, j) { el.classList.toggle('on', j === i); el.classList.remove('front'); });
    Array.prototype.forEach.call(tabs.children, function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    rackText();
    var b = tabs.children[i];
    if (tabs.scrollWidth > tabs.clientWidth) { try { tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' }); } catch (e) { tabs.scrollLeft = b.offsetLeft; } }
    ['rack-ghost', 'rack-panel'].forEach(function (id) { var el = $(id); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
  }
  function initRack() {
    var hang = $('rack-hang'), tabs = $('rack-tabs');
    RACK.forEach(function (it, i) {
      var el = document.createElement('div'); el.className = 'hg'; el.style.setProperty('--i', i);
      el.innerHTML = '<span class="hg-in"><img class="hgr" src="assets/rack/hanger.webp" alt="" width="600" height="250" draggable="false">' +
        '<img class="gf" src="assets/rack/' + it.k + '-front.webp" alt="" width="600" height="616" draggable="false">' +
        '<img class="gf b" src="assets/rack/' + it.k + '-back.webp" alt="" width="600" height="616" draggable="false"></span>';
      /* tekan kaos yang sedang menghadap kita untuk membaliknya; tekan kaos lain untuk memilihnya */
      el.addEventListener('click', function () { if (i === rackI) rackFlip(); else rackSet(i, true); });
      if (fine) el.addEventListener('pointerenter', function () { rackSet(i, true); });
      hang.appendChild(el);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.id = 'rack-tab-' + it.k; b.textContent = it.n; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'rack-panel');
      b.addEventListener('click', function () { rackSet(i, true); });
      b.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' ? (i + 1) % RACK.length : e.key === 'ArrowLeft' ? (i + RACK.length - 1) % RACK.length : -1;
        if (to < 0) return; e.preventDefault(); rackSet(to, true); tabs.children[to].focus();
      });
      tabs.appendChild(b);
    });
    $('rack-flip').addEventListener('click', rackFlip);
    /* tombol Pesan seperti ini: item di form pesanan langsung terisi kaos oversize */
    $('rack-order').addEventListener('click', function () { $('o-item').value = 'Kaos oversize'; syncOrder(); });
    rackSet(0);
    window.addEventListener('resize', fitGhost);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGhost);
    if (!reduced && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        clearInterval(rackAuto);
        if (!es[0].isIntersecting) return;
        fitGhost();
        if (!rackTouched) rackAuto = setInterval(function () { rackSet((rackI + 1) % RACK.length); }, 3000);
      }, { threshold: 0.35 }).observe($('rack'));
    }
  }

  /* ---------- halaman: beranda, portofolio, FAQ (lewat #hash) ---------- */
  /* Portofolio dan FAQ punya wadah sendiri. Cara order, Form pesanan, dan Kontak adalah bagian beranda yang ditampilkan sendiri sebagai halaman. */
  var BOXES = ['beranda', 'portofolio', 'faq'], SOLO = ['cara-order', 'pesan', 'kontak'], curView = '';
  function route() {
    var h = (location.hash || '').slice(1), solo = SOLO.indexOf(h) >= 0 ? h : '';
    var v = solo || (BOXES.indexOf(h) > 0 ? h : 'beranda'), box = solo ? 'beranda' : v, home = $('view-beranda');
    BOXES.forEach(function (n) { $('view-' + n).hidden = n !== box; });
    Array.prototype.forEach.call(home.children, function (c) {
      c.hidden = solo ? !(c.id === solo || (solo === 'cara-order' && c.id === 'cta-order')) : c.id === 'cta-order';
    });
    if (solo) home.setAttribute('data-solo', solo); else home.removeAttribute('data-solo');
    /* pindah tab: halaman baru naik pelan, bukan muncul mendadak */
    if (curView && v !== curView && !reduced) {
      var tgt = solo ? $(solo) : (box === 'beranda' ? null : $('view-' + box));
      if (tgt) { tgt.classList.remove('view-in'); void tgt.offsetWidth; tgt.classList.add('view-in'); }
    }
    document.querySelectorAll('[data-view]').forEach(function (a) {
      if (a.getAttribute('data-view') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var el = v === 'beranda' && h && h !== 'top' && h !== 'beranda' ? document.getElementById(h) : null;
    if (el) el.scrollIntoView();
    else if (v !== curView || h === 'top') { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } }
    curView = v;
    if (scrollUi) scrollUi();
    if (box === 'beranda' && !solo && rackI >= 0) fitGhost();
  }
  window.addEventListener('hashchange', route);

  /* ---------- mulai ---------- */
  $('lang-btn').addEventListener('click', function () { setLang(LANG === 'en' ? 'id' : 'en', true); });
  $('mode-btn').addEventListener('click', function () { setMode(ROOT.getAttribute('data-mode') === 'light' ? 'dark' : 'light', true); });
  setMode(ROOT.getAttribute('data-mode')); setLang(LANG);
  initScrollUi();
  route();
  initRack();
  initReveal();
  initLooks();
  tilt($('label-wrap'), $('cinfo'), 7, -6);
  Promise.all([loadTee('front'), loadTee('back'), loadImg('assets/wordmark-cream.png'), loadImg('assets/wordmark-red.png')]).then(function (r) {
    WM.cream = r[2]; WM.red = r[3];
    initStudio(); initRing(); ready = true;
    document.documentElement.setAttribute('data-ready', '1');
  }).catch(function (e) { if (window.console) console.error(e); showTab('desain'); status('d-status', tr('Gambar mockup gagal dimuat. Muat ulang halaman.', 'The mockup images failed to load. Reload the page.')); });
  loadImg('assets/lockup-cream.png').then(function (im) { var c = mk(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, 0, 0); logoUrl = c.toDataURL('image/png'); }).catch(function () {});
})();
