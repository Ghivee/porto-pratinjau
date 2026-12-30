/* =========================================================
   DATA DIAGRAM PER PROJEK
   Kunci = id projek di data.js. Isinya diringkas dari deskripsi
   projek dan repositorinya, tanpa fitur tambahan.

   activity:
     lanes  = jalur (siapa atau komponen apa yang mengerjakan)
     steps  = urutan langkah, tiap langkah satu baris:
       { l: nomor jalur, t: "teks" }                     langkah biasa
       { l, t, go: nomor | "E" }                         lompat, bukan ke langkah berikutnya
       { l, q: "pertanyaan", y: "Ya", n: "Tidak", to }   keputusan; "Ya" lanjut ke langkah
                                                        berikutnya, "Tidak" ke langkah nomor `to`
                                                        (atau "E" untuk selesai)
   usecase:
     system = nama batas sistem
     actors = [{ n: nama, c: [nomor use case], r: true bila di sisi kanan (sistem luar) }]
     cases  = daftar use case
     rel    = [[dari, ke, "include" | "extend"]]
   ========================================================= */
window.FLOWS = {
  "antikobongan": {
    activity: {
      lanes: ["Node ESP32", "Logger Python", "Supabase", "Dasbor web"],
      steps: [
        { l: 0, t: "Baca suhu, kelembapan, gas dan asap, tekanan, kelembapan tanah" },
        { l: 0, t: "Kirim JSON lewat MQTT" },
        { l: 1, t: "Terima dan periksa pembacaan" },
        { l: 2, t: "Simpan pembacaan" },
        { l: 1, q: "Perlu peringatan?", y: "Ya", n: "Tidak", to: 6 },
        { l: 1, t: "Kirim peringatan ke Telegram" },
        { l: 3, t: "Ambil data lewat API serverless" },
        { l: 3, t: "Tampilkan indeks risiko, tren, peta node, log" },
        { l: 3, q: "Node masih mengirim?", y: "Ya", n: "Tidak", to: 10 },
        { l: 3, t: "Tampilkan pembacaan terkini", go: "E" },
        { l: 3, t: "Tandai offline (last-will MQTT) dan tulis berapa lama lalu" }
      ]
    },
    usecase: {
      system: "Sistem AntiKobongan",
      actors: [
        { n: "Pengguna dasbor", c: [0, 1, 2, 3, 4, 5] },
        { n: "Node ESP32", c: [6, 4], r: true }
      ],
      cases: [
        "Melihat indeks risiko kebakaran",
        "Melihat tren sensor",
        "Melihat peta node",
        "Membaca log peringatan",
        "Memantau status online atau offline node",
        "Menerima peringatan di Telegram",
        "Mengirim pembacaan sensor"
      ]
    }
  },

  "rumisync": {
    activity: {
      lanes: ["Perangkat ESP32", "Layanan Node.js", "Supabase", "Dasbor React"],
      steps: [
        { l: 0, t: "Baca suhu tubuh, suara kunyah, tag BLE" },
        { l: 0, t: "Publikasikan lewat MQTT" },
        { l: 1, t: "Terima aliran MQTT" },
        { l: 2, t: "Simpan data" },
        { l: 3, t: "Baca data per hewan" },
        { l: 3, t: "Tampilkan skor kesehatan gabungan (GHSI)" },
        { l: 3, q: "Sinyal BLE (RSSI) melemah?", y: "Ya", n: "Tidak", to: "E" },
        { l: 3, t: "Tandai koneksi melemah di kontrol sistem" }
      ]
    },
    usecase: {
      system: "Sistem Rumisync",
      actors: [
        { n: "Peternak", c: [0, 1, 2, 3, 4, 5] },
        { n: "Dokter hewan", c: [0, 1] },
        { n: "Perangkat ESP32", c: [6], r: true }
      ],
      cases: [
        "Melihat pembacaan langsung per hewan",
        "Melihat skor kesehatan (GHSI)",
        "Memformulasi pakan dengan baseline metana",
        "Memakai pengoptimal pakan berbasis AI",
        "Mengatur kamera, pemindai, dan segmen rel",
        "Memantau RSSI dan log sistem",
        "Mengirim data sensor"
      ],
      rel: [[3, 2, "extend"]]
    }
  },

  "gent-vision": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Pilih mode retail atau konsumen" },
        { l: 0, t: "Sejajarkan stiker di bingkai stensil, ambil foto" },
        { l: 1, t: "Rata-rata 10 frame, kalibrasi Von Kries" },
        { l: 1, t: "Ubah sRGB ke RGB linear, XYZ, lalu CIE Lab" },
        { l: 1, t: "Perkirakan pH dan TVB-N dari spektrum kurkumin-DES" },
        { l: 1, t: "Tampilkan hasil dan saran penyimpanan (FEFO)" },
        { l: 1, t: "Simpan riwayat di localStorage" },
        { l: 0, q: "Perlu laporan?", y: "Ya", n: "Tidak", to: "E" },
        { l: 1, t: "Buat laporan PDF berisi foto dan pembacaan" }
      ]
    },
    usecase: {
      system: "Sistem GENT-Vision",
      actors: [
        { n: "Pekerja toko", c: [0, 1, 2, 3, 4] },
        { n: "Pembeli", c: [0, 1, 2, 3, 4] }
      ],
      cases: [
        "Memindai stiker indikator",
        "Melihat pH dan TVB-N",
        "Menerima saran penyimpanan FEFO",
        "Melihat riwayat pemindaian",
        "Mengunduh laporan PDF"
      ]
    }
  },

  "salmosens": {
    activity: {
      lanes: ["Perangkat sensor", "API Next.js", "Basis data", "Dasbor web"],
      steps: [
        { l: 0, t: "Uji sampel (ayam, telur, susu mentah, daging sapi)" },
        { l: 0, t: "Kirim CFU, hasil, GPS, baterai, varian ke /api/tests" },
        { l: 1, t: "Terima catatan uji" },
        { l: 2, t: "Simpan catatan (Prisma)" },
        { l: 1, q: "Hasil positif?", y: "Ya", n: "Tidak", to: 6 },
        { l: 1, t: "Tampilkan di /api/alerts" },
        { l: 3, t: "Tampilkan data sesuai peran (GOVERNMENT, PRO, HOME)" },
        { l: 3, t: "Tampilkan peta sebaran dan angka gabungan" },
        { l: 3, t: "Buat laporan lewat /api/report" }
      ]
    },
    usecase: {
      system: "Sistem Salmosens",
      actors: [
        { n: "Regulator (GOVERNMENT)", c: [1, 2, 3, 4, 5] },
        { n: "Penguji profesional (PRO)", c: [1, 2, 3, 5] },
        { n: "Rumah tangga (HOME)", c: [1, 2] },
        { n: "Perangkat sensor", c: [0], r: true }
      ],
      cases: [
        "Mengirim hasil uji sampel",
        "Melihat catatan uji sesuai peran",
        "Melihat sebaran kontaminasi di peta",
        "Melihat peringatan hasil positif",
        "Melihat gambaran dari banyak penguji",
        "Membuat laporan"
      ]
    }
  },

  "saratrasaaa": {
    activity: {
      lanes: ["Relawan", "Aplikasi web", "YoBasePay", "Admin"],
      steps: [
        { l: 0, t: "Isi pendaftaran, verifikasi OTP" },
        { l: 1, t: "Simpan pendaftaran" },
        { l: 0, q: "Bayar otomatis?", y: "Ya", n: "Unggah bukti", to: 4 },
        { l: 2, t: "Kirim webhook (shared secret, allowlist IP)", go: 5 },
        { l: 3, t: "Konfirmasi bukti bayar" },
        { l: 1, t: "Tandai pembayaran lunas" },
        { l: 1, t: "Kirim notifikasi WhatsApp (Fonnte)" },
        { l: 0, t: "Unggah swafoto saat hari acara" },
        { l: 1, t: "Catat check-in" }
      ]
    },
    usecase: {
      system: "Sistem SaratRasaaa Web",
      actors: [
        { n: "Relawan", c: [0, 1, 2, 3, 4] },
        { n: "Admin panitia", c: [5, 6, 7, 8] },
        { n: "YoBasePay", c: [6], r: true },
        { n: "WhatsApp (Fonnte)", c: [7], r: true }
      ],
      cases: [
        "Mendaftar dengan OTP",
        "Memeriksa status pendaftaran",
        "Membayar (bukti atau otomatis)",
        "Check-in dengan swafoto",
        "Melihat papan peringkat dan galeri",
        "Mengelola acara dan pendaftar",
        "Mengonfirmasi pembayaran",
        "Menyiarkan pesan WhatsApp",
        "Mengelola keuangan dan testimoni"
      ]
    }
  },

  "tofu-heal": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Potret sensor di atas luka lewat stensil kamera" },
        { l: 1, t: "Tampilkan metrik kalibrasi RGB" },
        { l: 1, t: "Koreksi warna ke iluminan D65" },
        { l: 1, t: "Buang piksel silau dan bayangan" },
        { l: 1, t: "Hitung hue" },
        { l: 1, q: "Warna terlalu pudar?", y: "Ya", n: "Tidak", to: 7 },
        { l: 1, t: "Tampilkan galat, bukan angka", go: "E" },
        { l: 1, t: "Petakan hue ke pH 4 sampai 10" },
        { l: 1, t: "Beri label dan tingkat keyakinan" },
        { l: 1, t: "Simpan di localStorage, tampilkan tren" }
      ]
    },
    usecase: {
      system: "Sistem Tofu-Heal",
      actors: [{ n: "Pengguna", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memotret sensor dengan panduan stensil",
        "Melihat metrik kalibrasi",
        "Melihat pH, label, dan keyakinan",
        "Melihat riwayat dan tren",
        "Menghapus riwayat analisis"
      ],
      rel: [[2, 0, "include"]]
    }
  },

  "bilova": {
    activity: {
      lanes: ["Pasien", "Aplikasi React", "Supabase", "Admin"],
      steps: [
        { l: 0, t: "Daftar atau masuk (Supabase Auth)" },
        { l: 1, t: "Baca kolom role di tabel profiles" },
        { l: 1, q: "Role admin?", y: "Ya", n: "Pasien", to: 4 },
        { l: 3, t: "Buka dasbor admin", go: 9 },
        { l: 0, t: "Buka beranda dan jadwal obat" },
        { l: 0, t: "Ketuk konfirmasi dosis" },
        { l: 2, t: "Catat di compliance_logs, kurangi stok" },
        { l: 0, t: "Catat gejala" },
        { l: 2, t: "Simpan di symptom_logs" },
        { l: 3, t: "Lihat riwayat kepatuhan dan lini masa gejala" }
      ]
    },
    usecase: {
      system: "Sistem Bilova",
      actors: [
        { n: "Pasien", c: [0, 1, 2, 3, 4] },
        { n: "Dokter atau apoteker (admin)", c: [0, 5, 6, 7] }
      ],
      cases: [
        "Masuk dan reset kata sandi",
        "Melihat jadwal obat",
        "Mengonfirmasi dosis",
        "Mencatat gejala",
        "Membaca artikel dan kuis edukasi",
        "Melihat data pasien dan riwayat kepatuhan",
        "Melihat lini masa gejala",
        "Mengelola artikel dan kuis"
      ]
    }
  },

  "pantau-tokder": {
    activity: {
      lanes: ["Pengguna", "Sistem", "Platform sosial"],
      steps: [
        { l: 0, t: "Masuk ke aplikasi" },
        { l: 1, q: "Pemilik?", y: "Ya", n: "Staf", to: 3 },
        { l: 1, t: "Tampilkan pendapatan, pengaturan, analitik channel", go: 4 },
        { l: 1, t: "Tampilkan dasbor harian dan data milik sendiri" },
        { l: 0, t: "Unggah file untuk diposting" },
        { l: 1, t: "Simpan file sekali di Vercel Blob, buat draf" },
        { l: 0, t: "Terbitkan secara eksplisit" },
        { l: 2, t: "Tayang di TikTok, Instagram, Facebook, YouTube" }
      ]
    },
    usecase: {
      system: "Sistem Pantau Tokder",
      actors: [
        { n: "Pemilik", c: [0, 1, 2, 3, 4, 5] },
        { n: "Staf", c: [6, 7, 8, 5] },
        { n: "Platform sosial", c: [5], r: true }
      ],
      cases: [
        "Melihat analitik beberapa channel YouTube",
        "Melihat saran konten",
        "Melihat pendapatan dan pengaturan",
        "Mengelola penggajian",
        "Melacak tautan keluar dan impor CSV",
        "Memposting ke banyak platform",
        "Absen (IP Wi-Fi dan GPS)",
        "Melihat dasbor harian dan kinerja sendiri",
        "Mengajukan cuti dan klaim"
      ]
    }
  },

  "kopi-kenteng": {
    activity: {
      lanes: ["Admin", "Situs Next.js", "Pengunjung", "Groq (LLM)"],
      steps: [
        { l: 0, t: "Masuk ke area admin (JWT)" },
        { l: 0, t: "Ubah produk, promo, testimoni, atau pengaturan" },
        { l: 1, t: "Simpan ke Postgres lewat Prisma" },
        { l: 2, t: "Buka beranda, blog, atau FAQ" },
        { l: 1, t: "Tampilkan konten terbaru" },
        { l: 2, t: "Tanya menu, jam buka, atau lokasi di chat" },
        { l: 1, t: "Teruskan ke /api/chat (Vercel AI SDK)" },
        { l: 3, t: "Susun jawaban" },
        { l: 1, t: "Tampilkan jawaban di chat" }
      ]
    },
    usecase: {
      system: "Sistem Kopi Kenteng",
      actors: [
        { n: "Pengunjung", c: [0, 1, 2] },
        { n: "Admin", c: [3, 4, 5] },
        { n: "Groq (LLM)", c: [2], r: true }
      ],
      cases: [
        "Melihat produk dan promo",
        "Membaca blog dan FAQ",
        "Bertanya lewat chat",
        "Masuk ke area admin",
        "Mengelola produk, promo, testimoni",
        "Mengubah pengaturan situs"
      ]
    }
  },

  "bbb-id": {
    activity: {
      lanes: ["Penjual", "Pembeli", "Situs dan fungsi serverless", "YoBasePay"],
      steps: [
        { l: 0, t: "Daftar dan isi profil (kampus, telepon, tahun masuk)" },
        { l: 0, t: "Pasang barang lewat formulir" },
        { l: 1, t: "Jelajah dan buka detail produk" },
        { l: 1, t: "Pesan barang" },
        { l: 2, t: "Buat pesanan dan pembayaran" },
        { l: 3, t: "Kirim callback pembayaran" },
        { l: 2, q: "Tanda tangan HMAC valid?", y: "Ya", n: "Tidak", to: 8 },
        { l: 2, t: "Tandai pesanan lunas", go: "E" },
        { l: 2, t: "Tolak callback" }
      ]
    },
    usecase: {
      system: "Sistem BBB.id",
      actors: [
        { n: "Penjual", c: [0, 1, 4] },
        { n: "Pembeli", c: [0, 2, 3, 4] },
        { n: "YoBasePay", c: [5], r: true }
      ],
      cases: [
        "Daftar, masuk, reset kata sandi",
        "Memasang barang",
        "Menjelajah dan melihat detail produk",
        "Memesan dan membayar",
        "Melihat barang dan pesanan sendiri",
        "Mengonfirmasi pembayaran lewat callback"
      ],
      rel: [[3, 5, "include"]]
    }
  },

  "zoonocheck": {
    activity: {
      lanes: ["Pengunjung", "Situs PWA"],
      steps: [
        { l: 0, t: "Buka situs" },
        { l: 1, t: "Service worker menyimpan halaman untuk offline" },
        { l: 0, t: "Baca ensiklopedia zoonosis" },
        { l: 0, t: "Jawab 7 pertanyaan skrining" },
        { l: 1, t: "Simpan jawaban di perangkat, 0 data ke server" },
        { l: 1, t: "Tampilkan takaran paparan di rumah" },
        { l: 0, t: "Ulangi kebiasaan bersih sesuai pengingat" }
      ]
    },
    usecase: {
      system: "Sistem ZoonoCheck",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3] }],
      cases: [
        "Membaca ensiklopedia zoonosis",
        "Mengisi skrining risiko (7 pertanyaan)",
        "Melihat pengingat kebiasaan bersih",
        "Memasang sebagai PWA dan membuka offline"
      ]
    }
  },

  "claros": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Catat satu keyakinan (Belief Audit)" },
        { l: 0, t: "Telusuri asal dan kekuatan keyakinan" },
        { l: 1, t: "Petakan sumber terhadap tingkat keyakinan (Origin Map)" },
        { l: 0, t: "Berlatih di Critical Gym" },
        { l: 1, t: "Nilai jawaban dengan rutin lokal" },
        { l: 1, t: "Simpan di localStorage" },
        { l: 1, t: "Hitung Clarity Score, tampilkan di dashboard" }
      ]
    },
    usecase: {
      system: "Sistem Claros",
      actors: [{ n: "Pengguna", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Mencatat dan mengaudit keyakinan",
        "Melihat Origin Map",
        "Berlatih steel-manning",
        "Menjalankan simulator bias kognitif",
        "Melihat Clarity Score dan ringkasan"
      ]
    }
  },

  "nutrisea": {
    activity: {
      lanes: ["Orang tua", "Aplikasi pelacak", "Admin"],
      steps: [
        { l: 0, t: "Masuk ke akun orang tua" },
        { l: 0, t: "Isi data balita" },
        { l: 1, t: "Simpan ke Supabase" },
        { l: 0, t: "Baca konten edukasi, kerjakan kuis" },
        { l: 2, t: "Kelola data balita, pasien, konten, dan kuis" },
        { l: 2, t: "Pantau kepatuhan" }
      ]
    },
    usecase: {
      system: "Sistem NutriSea",
      actors: [
        { n: "Calon pelanggan, mitra, juri", c: [0] },
        { n: "Orang tua", c: [1, 2, 3] },
        { n: "Admin", c: [4, 5, 6] }
      ],
      cases: [
        "Membaca gagasan produk di landing page",
        "Mengisi data balita",
        "Membaca konten edukasi",
        "Mengerjakan kuis",
        "Mengelola data balita dan pasien",
        "Mengelola konten edukasi dan kuis",
        "Memantau kepatuhan"
      ]
    }
  },

  "kidzy-daily": {
    activity: {
      lanes: ["Pengunjung", "Situs (browser)"],
      steps: [
        { l: 0, t: "Ikuti cerita: beri makan Kidzy, pelajari ginjal" },
        { l: 0, t: "Check-in: pilih minuman, makanan, item apotek" },
        { l: 1, t: "Susun Kidney Receipt" },
        { l: 0, t: "Lacak empat kebiasaan" },
        { l: 1, t: "Tulis entri ke IndexedDB, cermin ke localStorage, rantai hash SHA-256" },
        { l: 1, q: "Rantai hash utuh saat dimuat?", y: "Ya", n: "Putus", to: 7 },
        { l: 1, t: "Tampilkan riwayat 30 hari dan Streak Card PNG", go: "E" },
        { l: 1, t: "Tandai data diubah di luar aplikasi" }
      ]
    },
    usecase: {
      system: "Sistem Kidzy Daily",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3, 4, 5, 6] }],
      cases: [
        "Mengikuti cerita dan memberi makan Kidzy",
        "Check-in dan menerima Kidney Receipt",
        "Melacak empat kebiasaan",
        "Melihat riwayat 30 hari dan check-up",
        "Mengunduh Streak Card PNG",
        "Mencadangkan dan memulihkan data",
        "Membaca sumber bernomor dan beralih bahasa"
      ]
    }
  },

  "ngisingers": {
    activity: {
      lanes: ["Pengguna","Aplikasi web","Supabase"],
      steps: [
        { l: 0, t: "Daftar atau masuk dengan verifikasi Turnstile" },
        { l: 0, t: "Mulai mencatat di toilet terdaftar" },
        { l: 1, t: "Periksa jarak dan akurasi GPS" },
        { l: 1, q: "Lokasi valid?", y: "Ya", n: "Tidak", to: 7 },
        { l: 1, t: "Simpan catatan dan antrekan sinkronisasi" },
        { l: 2, t: "Validasi ulang dan hitung XP di server" },
        { l: 1, t: "Perbarui statistik, streak, dan klasemen", go: "E" },
        { l: 1, t: "Tampilkan toilet terdekat di peta" }
      ]
    },
    usecase: {
      system: "Sistem Ngisingers",
      actors: [
        { n: "Pengguna", c: [0, 1, 2, 3, 4, 5] },
        { n: "Supabase", c: [5], r: true }
      ],
      cases: [
        "Mencatat waktu, durasi, dan skala Bristol",
        "Melihat statistik dan mengunduh laporan PDF",
        "Mencari toilet terdekat di peta",
        "Menilai dan mengulas toilet",
        "Mengikuti klan, duel, dan klasemen",
        "Menyinkronkan data antarperangkat"
      ]
    }
  },

  "banding-in": {
    activity: {
      lanes: ["Penjual", "Pembeli", "Aplikasi (Firebase)"],
      steps: [
        { l: 0, t: "Pasang barang dengan harga dan foto" },
        { l: 2, t: "Unggah foto ke Storage, simpan data ke Firestore" },
        { l: 1, t: "Jelajah dan saring barang" },
        { l: 1, t: "Bandingkan harga dengan barang sejenis" },
        { l: 1, t: "Chat dengan penjual" },
        { l: 2, t: "Simpan riwayat chat" }
      ]
    },
    usecase: {
      system: "Sistem Banding.in",
      actors: [
        { n: "Penjual", c: [0, 1, 4] },
        { n: "Pembeli", c: [0, 2, 3, 4] }
      ],
      cases: [
        "Masuk (Firebase Auth)",
        "Memasang barang",
        "Menjelajah dan menyaring barang",
        "Membandingkan harga",
        "Chat sebelum memutuskan"
      ]
    }
  },

  "before-the-bite": {
    activity: {
      lanes: ["Pengunjung", "Panduan (browser)"],
      steps: [
        { l: 0, t: "Pilih peran" },
        { l: 1, t: "Tampilkan tahap: sebelum, saat, sesudah paparan" },
        { l: 0, t: "Kerjakan langkah komitmen tahap itu" },
        { l: 1, q: "Langkah selesai?", y: "Ya", n: "Belum", to: 2 },
        { l: 0, t: "Jalankan pengatur waktu cuci luka" },
        { l: 0, t: "Jawab pemeriksa mitos dan fakta" },
        { l: 1, t: "Validasi jawaban, lanjut ke tahap berikutnya" }
      ]
    },
    usecase: {
      system: "Sistem Before the Bite",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memilih peran",
        "Mengikuti tiga tahap pencegahan",
        "Memakai pengatur waktu cuci luka",
        "Memeriksa mitos dan fakta",
        "Melihat kemajuan di bilah navigasi"
      ]
    }
  },

  "kantorai": {
    activity: {
      lanes: ["Pengguna (Bos)", "Kantor Piksel", "Server AI / Telegram"],
      steps: [
        { l: 0, t: "Rekrut agen, atur persona & skill" },
        { l: 0, t: "Kirim brief tugas atau panggil rapat" },
        { l: 1, q: "Mode Live aktif?", y: "Ya", n: "Simulasi", to: 5 },
        { l: 2, t: "Jalankan model AI & stream hasil lewat SSE" },
        { l: 2, t: "Catat token, energi agen, dan kirim notifikasi Telegram" },
        { l: 1, t: "Tampilkan progres di kantor piksel & tunggu persetujuan" }
      ]
    },
    usecase: {
      system: "Sistem KantorAI",
      actors: [
        { n: "Pengguna (Bos)", c: [0, 1, 2, 3] },
        { n: "Agen AI", c: [1, 2, 4] }
      ],
      cases: [
        "Merekrut dan mengatur persona agen",
        "Menugaskan brief riset, tulis, dan review",
        "Mengadakan rapat tim dengan notulen otomatis",
        "Menyetujui atau meminta revisi hasil",
        "Sinkronisasi tugas lewat Telegram & Keychain Mac"
      ]
    }
  },

  "beben-game": {
    activity: {
      lanes: ["Pemain (Anak)", "Game PWA", "Audio & Penyimpanan"],
      steps: [
        { l: 0, t: "Pilih bahasa (ID / EN) dan mini-game" },
        { l: 2, t: "Putar musik synthesizer & narator suara neural" },
        { l: 0, t: "Mainkan level dan kumpulkan bintang" },
        { l: 1, q: "Level selesai?", y: "Ya", n: "Coba lagi", to: 2 },
        { l: 2, t: "Simpan progres & koleksi Pokédex lokal (offline)" }
      ]
    },
    usecase: {
      system: "Petualangan Laut Pokémon",
      actors: [{ n: "Pemain", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memainkan 19 mini-game edukasi (5 level tiap game)",
        "Mendengarkan narator neural dua bahasa",
        "Menjelajah Pokédex 1.025 Pokémon",
        "Menyimpan bintang & progres tanpa akun",
        "Memasang dan bermain offline sebagai PWA"
      ]
    }
  }
};
