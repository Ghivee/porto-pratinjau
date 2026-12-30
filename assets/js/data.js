/* =========================================================
   KONTEN PORTOFOLIO
   Semua teks, gambar, dan tautan diatur dari file ini.
   Isi diambil dari repositori GitHub dan situs yang berjalan.
   Jangan menambah klaim yang tidak bisa dicek orang lain.
   ========================================================= */

window.PORTFOLIO = {
  site: {
    name: "Galang Ahmad Ghifari",
    shortName: "Galang Ahmad Ghifari",
    role: "Mobile & Web Developer",
    email: "ghifariahmad212@gmail.com",

    /* Foto tanpa latar (transparan), setengah badan, rasio sekitar 4:5.
       assets/img/profile-hero.webp adalah hasil pangkas dari profile.png (kepala sampai pinggang,
       diperkecil ke 1200 x 1500) supaya ringan. */
    photo: "assets/img/profile-hero.webp",

    /* Beranda (hero): teks yang tampil di sekitar nama raksasa. Semuanya bisa diubah dari admin.
       Teks "Tentang saya" di kolom kiri diambil dari site.about. notes: kalimat yang diketik sendiri di kartu catatan, diambil dari bagian Tentang. */
    hero: {
      /* Foto dokumentasi kegiatan yang tergantung di rel kanan atas beranda dan bergeser sendiri.
         Ukuran dan rasio bebas (landscape, potret, 1:1, 3:4): bingkai mengikuti foto dan foto
         tidak dipotong. Entri di bawah adalah PENAMPUNG (gambar contoh), ganti dengan foto
         Anda dari admin atau taruh file di assets/img/hero/. Daftar kosong menyembunyikan rel. */
      photos: [
        { src: "assets/img/hero/contoh-landscape.svg", alt: "Contoh foto landscape" },
        { src: "assets/img/hero/contoh-potret.svg", alt: "Contoh foto potret" },
        { src: "assets/img/hero/contoh-kotak.svg", alt: "Contoh foto persegi" },
        { src: "assets/img/hero/contoh-lebar.svg", alt: "Contoh foto lebar" },
        { src: "assets/img/hero/contoh-4x5.svg", alt: "Contoh foto potret 4:5" }
      ],
      roles: ["IoT", "Web", "Mobile"],
      cta: "Hubungi saya",
      bookLabel: "Projek unggulan",
      noteTitle: "Catatan kecil",
      greeting: "Halo,",
      stamp: "Kirim",
      postmark: "Terkirim",
      sealing: "Disegel",
      counter: "Catatan",
      notes: [
        "Asli Banjarnegara, sekarang kuliah TI di Untidar sambil terus ngulik projek.",
        "Suka ngerjain dari hulu ke hilir: nyolder ESP32, bikin backend, sampai tampilannya rapi.",
        "Di luar ngoding, sering ngedit video, main basket, dan sempat jadi barista juga.",
        "Jika ada ide seru atau mau kolaborasi bareng, kabarin aja—saya selalu terbuka."
      ],
      splash: true,
      cursor: true,
      spotlight: false
    },

    lead: "Mobile & Web Developer | Video Production | Sustainable Tech Enthusiast — Mahasiswa S1 Teknologi Informasi Universitas Tidar.",

    about: [
      "Saya seorang mahasiswa S1 Teknologi Informasi yang proaktif dan mudah beradaptasi. Memiliki pengalaman dalam koordinasi tim dan komunikasi interpersonal melalui berbagai peran di organisasi dan kepanitiaan.",
      "Saya adalah seorang kolaborator yang antusias dan cepat belajar. Siap untuk menerapkan keterampilan pemecahan masalah dalam lingkungan yang dinamis."
    ],

    facts: [
      ["Domisili", "Banjarnegara, Jawa Tengah"],
      ["Kampus", "S1 Teknologi Informasi, Universitas Tidar"],
      ["Fokus", "IoT · Web · Mobile · Video"],
      ["Status", "Terbuka untuk kolaborasi & projek"]
    ],

    /* Projek unggulan untuk karusel orbit (bagian #unggulan). id mengacu
       ke items di bawah; teks ringkas, aksen, gambar, stack diambil dari sana. */
    featured: [
      {"id":"ngisingers","line1":"Pelacak","line2":"Pencernaan","eyebrow":"Web · Kesehatan"},
      { id: "antikobongan", line1: "Pemantau",  line2: "Kebakaran",  eyebrow: "IoT · Hutan dan lahan" },
      { id: "salmosens",    line1: "Dasbor",    line2: "Salmonella", eyebrow: "IoT · Keamanan pangan" },
      { id: "gent-vision",  line1: "Pemindai",  line2: "Daging",     eyebrow: "Web · Pengolahan citra" },
      { id: "tofu-heal",    line1: "Estimasi",  line2: "pH Luka",    eyebrow: "Web · Prototipe riset" }
    ],

    /* Galeri dokumentasi kegiatan (lomba dan lainnya). Taruh foto di assets/img/kegiatan/
       (disarankan lebar 1600 sampai 2000 px, JPG di bawah 500 KB) dan, bila mau, versi kecil
       lebar 160 px di assets/img/kegiatan/thumb/ untuk thumbnail. Tiap kegiatan:
       {
         src: "assets/img/kegiatan/lomba-iot.jpg",
         thumb: "assets/img/kegiatan/thumb/lomba-iot.jpg",   // opsional
         title: "Nama kegiatan",
         date: "Oktober 2025",
         place: "Kota atau tempat",
         badge: "Juara 2",                                   // opsional: hasil atau peran
         desc: "Cerita singkat: apa yang dikerjakan, siapa yang terlibat, apa yang didapat.",
         tags: ["Lomba", "IoT"],                             // opsional
         alt: "Deskripsi foto untuk pembaca layar"            // opsional, bawaannya title
       }
       Selama daftar ini kosong, galeri menampilkan keterangan "sedang disiapkan". */
    /* CONTOH SEMENTARA untuk melihat tampilan galeri. Foto dan teks di bawah bukan dokumentasi
       asli (foto memakai tangkapan layar projek sebagai pengganti). Ganti seluruh isi dengan
       kegiatan Anda, atau kosongkan menjadi `moments: []`. */
    moments: [
      { src: "assets/img/projects/kopikenteng-v2-desktop.jpg", title: "Contoh: Nama Lomba Nasional", date: "Bulan Tahun", place: "Kota", badge: "Contoh tampilan",
        desc: "Teks contoh untuk melihat tata letak. Ceritakan di sini apa yang dikerjakan di kegiatan ini, siapa saja yang terlibat, dan apa yang Anda dapat darinya.",
        tags: ["Lomba", "Tim"] },
      { src: "assets/img/projects/saratrasaaa-v2-desktop.jpg", title: "Contoh: Kegiatan Komunitas", date: "Bulan Tahun", place: "Banjarnegara", badge: "Peran: panitia",
        desc: "Contoh keterangan kedua. Tulis peran Anda, jumlah peserta atau penerima manfaat bila ada, dan satu hal yang paling berkesan.",
        tags: ["Komunitas"] },
      { src: "assets/img/projects/zoonocheck-v2-desktop.jpg", title: "Contoh: Presentasi Karya", date: "Bulan Tahun", place: "Kampus",
        desc: "Contoh keterangan ketiga tanpa label hasil, untuk melihat tampilan bila badge dikosongkan.",
        tags: ["Presentasi", "Kampus", "Kesehatan"] },
      { src: "assets/img/projects/nutrisea-v2-desktop.jpg", title: "Contoh: Pameran Inovasi", date: "Bulan Tahun", place: "Kota", badge: "Finalis",
        desc: "Contoh keterangan keempat. Foto, judul, dan teks ini hanya penampung.",
        tags: ["Pameran"] },
      { src: "assets/img/projects/kidzy-v2-desktop.jpg", title: "Contoh: Lomba Video", date: "Bulan Tahun", place: "Daring",
        desc: "Contoh keterangan kelima.",
        tags: ["Video", "Lomba"] },
      { src: "assets/img/projects/claros-v2-desktop.jpg", title: "Contoh: Workshop", date: "Bulan Tahun", place: "Kota",
        desc: "Contoh keterangan keenam.",
        tags: ["Workshop"] }
    ],

    experience: [
      {
        role: "Video Editor",
        org: "Toko Deeres",
        type: "Kontrak · Jarak jauh",
        period: "Des 2023 – Sep 2025",
        span: "1 thn 10 bln",
        place: "Temanggung, Jawa Tengah",
        text: "Memproduksi video promosi untuk YouTube, TikTok, Instagram, dan Facebook, mulai dari konsep hingga penayangan. Tanggung jawab mencakup pemantauan tren konten, pengelolaan projek secara mandiri, konsistensi identitas brand, ketepatan jadwal tayang, serta produksi lapangan sebagai juru kamera dan talenta.",
        skills: ["Pengeditan video", "CapCut"]
      },
      {
        role: "Barista",
        org: "Renjana Coffee",
        type: "Kontrak · Di lokasi",
        period: "Sep 2022",
        span: "1 bln",
        place: "Dieng, Jawa Tengah",
        text: "Melayani pengunjung festival, mencakup pengaturan antrean, kebersihan area, ketersediaan stok, dan rekomendasi kopi.",
        skills: ["Layanan pelanggan"]
      }
    ],

    ticker: ["ESP32", "MQTT", "React", "Next.js", "Flutter", "Supabase", "Firebase", "Node.js", "Python", "TensorFlow.js", "Laravel", "Prisma", "TypeScript", "Tailwind CSS", "Vercel", "Railway"],

    socials: [
      ["GitHub", "https://github.com/Ghivee", "Ghivee"],
      ["LinkedIn", "https://www.linkedin.com/in/galangahmadghifari/", "galangahmadghifari"],
      ["Instagram", "https://www.instagram.com/ghifarieyy/", "@ghifarieyy"],
      ["Medium", "https://medium.com/@ghifariahmad212", "@ghifariahmad212"]
    ]
  },

  categories: {
    iot: { label: "IoT", color: "#3b6fd8" },
    web: { label: "Web", color: "#1f6feb" },
    mobile: { label: "Mobile", color: "#0f9d74" },
    edukasi: { label: "Edukasi & kesehatan", color: "#8250df" }
  },

  skills: [
    {
      group: "IoT dan sistem tertanam",
      items: ["ESP32", "Arduino (C++)", "MQTT", "BLE", "Sensor suhu, gas, tanah, tekanan", "MQTT last-will untuk status node"]
    },
    {
      group: "Web (frontend)",
      items: ["React", "Next.js", "Vite", "TypeScript", "JavaScript", "Tailwind CSS", "shadcn/ui", "Radix UI", "Framer Motion", "Recharts", "Chart.js", "Leaflet"]
    },
    {
      group: "Backend dan data",
      items: ["Node.js", "Express", "Prisma", "PostgreSQL", "SQLite", "Supabase (Auth, row-level security)", "Firebase (Auth, Firestore, Storage)", "Laravel (REST API)", "Python"]
    },
    {
      group: "Mobile",
      items: ["Flutter", "Dart", "SQLite terenkripsi (SQLCipher)", "Antrean sinkronisasi offline", "go_router"]
    },
    {
      group: "Integrasi dan deploy",
      items: ["Vercel", "Railway", "GitHub Actions", "GitHub Pages", "Webhook pembayaran (tanda tangan HMAC-SHA256)", "WhatsApp (Fonnte)", "Telegram Bot", "Vercel AI SDK (Groq)"]
    },
    {
      group: "Pengolahan citra",
      items: ["Ruang warna sRGB, XYZ, CIE Lab", "Kalibrasi Von Kries", "Kamera di browser (getUserMedia)", "TensorFlow.js", "PWA dan mode offline"]
    }
  ],

  items: [
    {
      "id": "ngisingers",
      "category": "web",
      "title": "Ngisingers",
      "tags": "React · Supabase · PWA",
      "summary": "Aplikasi web pencatat kesehatan pencernaan dengan peta toilet dan gamifikasi, telah diluncurkan untuk publik.",
      "accent": "#7438b5",
      "bg": "#f6f1ff",
      "cover": "assets/img/projects/ngisingers-v1-desktop.jpg",
      "gallery": [
        [
          "Desktop",
          "assets/img/projects/ngisingers-v1-desktop.jpg",
          2160,
          1350
        ],
        [
          "Mobile",
          "assets/img/projects/ngisingers-v1-mobile.jpg",
          824,
          1786
        ]
      ],
      "meta": [
        [
          "Kategori",
          "Web, kesehatan"
        ],
        [
          "Peran",
          "Perancang dan pengembang tunggal"
        ],
        [
          "Stack",
          "React, TypeScript, Vite, Tailwind, Supabase, Leaflet, PWA"
        ],
        [
          "Status",
          "Tayang untuk publik"
        ],
        [
          "Deploy",
          "Vercel, domain ngisingers.my.id"
        ],
        [
          "Tangkapan layar",
          "Mode lokal dengan data contoh"
        ]
      ],
      "links": [
        [
          "Coba Ngisingers",
          "https://www.ngisingers.my.id"
        ],
        [
          "Diskusikan projek serupa",
          "mailto:ghifariahmad212@gmail.com?subject=Diskusi%20projek"
        ]
      ],
      "body": [
        "Pola buang air besar merupakan salah satu indikator kesehatan pencernaan, tetapi jarang dicatat karena dianggap tabu. Ngisingers menjadikan pencatatan tersebut ringan dan konsisten melalui gamifikasi, serta membantu pengguna menemukan toilet yang layak di sekitarnya. Seluruh proses, mulai dari perancangan antarmuka, basis data, hingga peluncuran, saya kerjakan secara mandiri.",
        "## Hasil dan pencapaian",
        "- Telah diluncurkan untuk publik di www.ngisingers.my.id pada Desember 2026 dan dapat dipasang di ponsel sebagai PWA",
        "- Meraih skor Lighthouse 100 untuk aksesibilitas, praktik terbaik, dan SEO, serta 96 untuk performa desktop (diukur pada 30 Desember 2026)",
        "- Seluruh 152 pengujian otomatis berhasil, mencakup logika aplikasi, aturan akses basis data, sinkronisasi, dan pencegahan kecurangan",
        "- Menyediakan data awal 107 toilet di Banjarnegara, Temanggung, Purwokerto, Magelang, dan Yogyakarta yang bersumber dari OpenStreetMap",
        "## Fitur utama",
        "- Pencatatan waktu, durasi, dan skala Bristol, disertai asupan air dan serat, statistik pola pencernaan, serta laporan PDF untuk konsultasi dengan dokter",
        "- Peta toilet dengan penilaian, ulasan, foto, dan fitur darurat yang mengurutkan lokasi terdekat",
        "- XP, streak, misi, duel harian, klan, dan klasemen untuk menjaga konsistensi pencatatan",
        "- Avatar yang dapat dirakit, pilihan tema warna, dan studio story untuk membagikan pencapaian",
        "- Kunci PIN, mode samaran, dan akses offline dengan sinkronisasi antarperangkat",
        "## Arsitektur dan keamanan",
        "Antarmuka dibangun dengan React, TypeScript, Vite, dan Tailwind CSS, sedangkan data dan autentikasi dikelola oleh Supabase. Row-level security memastikan skala Bristol, durasi, serta asupan air dan serat hanya dapat dibaca oleh pemilik akun melalui aplikasi. Perhitungan XP ditegakkan di server, dan setiap catatan divalidasi berdasarkan jarak serta akurasi GPS terhadap toilet terdaftar. Pendaftaran dilindungi oleh Cloudflare Turnstile.",
        "Ngisingers merupakan alat pencatatan pribadi, bukan alat diagnosis, dan tidak menggantikan saran tenaga kesehatan.",
        "## Coba dan berkolaborasi",
        "Silakan coba Ngisingers secara langsung di www.ngisingers.my.id. Apabila Anda membutuhkan aplikasi serupa atau ingin berkolaborasi, hubungi saya melalui email untuk mendiskusikan kebutuhan Anda."
      ]
    },
    {
      id: "antikobongan",
      category: "iot",
      title: "AntiKobongan",
      tags: "ESP32 · MQTT · Python · Supabase",
      summary: "Sistem pemantauan risiko kebakaran hutan, mulai dari sensor di lapangan hingga dasbor web.",
      accent: "#3b6fd8",
      bg: "#161817",
      cover: "assets/img/projects/antikobongan-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/antikobongan-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/antikobongan-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "IoT"],
        ["Stack", "ESP32, MQTT, Python, Supabase, Vercel"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka dasbor", "https://antikobongan.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/antikobongan"]
      ],
      body: [
        "Asap dan panas di hutan atau lahan gambut kerap terlambat terdeteksi hingga api telah membesar. AntiKobongan (\"kobongan\" berarti terbakar dalam bahasa Jawa) memantau kondisi lapangan melalui node ESP32 dan menyajikannya dalam satu dasbor.",
        "## Alur data",
        "- Node ESP32 mengukur suhu, kelembapan udara, gas dan asap, tekanan udara, serta kelembapan tanah, kemudian mengirimkannya dalam format JSON melalui MQTT",
        "- Status online atau offline dikirim melalui MQTT last-will. Apabila node kehilangan daya atau jaringan, dasbor segera menandainya sebagai offline",
        "- Logger Python memvalidasi setiap pembacaan, menyimpannya ke Supabase, dan dapat mengirimkan peringatan ke Telegram",
        "- Dasbor dibangun dengan HTML, CSS, dan modul ES tanpa proses build, didukung API serverless di Vercel. Dasbor menyajikan indeks risiko, tren sensor, peta node, dan log peringatan",
        "## Keputusan perancangan",
        "Sistem ini tidak menyediakan mode simulasi sehingga seluruh angka pada dasbor merupakan pembacaan sensor yang sebenarnya. Apabila sebuah node berhenti mengirim data, dasbor menampilkan keterangan waktu seperti \"5 hari lalu\" dan menegaskan bahwa data tersebut bukan kondisi terkini.",
        "Skor risiko disertai catatan pada halaman bahwa nilainya merupakan perkiraan sederhana dari suhu, kelembapan udara, gas dan asap, serta kelembapan tanah, bukan indeks kebakaran resmi (FWI/KBDI).",
        "## Isi repositori",
        "Repositori memuat dasbor, API serverless, logger, firmware ESP32, skema SQL Supabase, dan panduan deploy di `docs/DEPLOY.md`."
      ]
    },
    {
      id: "rumisync",
      category: "iot",
      title: "Rumisync",
      tags: "ESP32 · MQTT · React · Supabase",
      summary: "Dasbor pemantauan kesehatan dan nutrisi sapi perah berbasis perangkat IoT.",
      accent: "#2f855a",
      cover: "",
      gallery: [],
      meta: [
        ["Kategori", "IoT"],
        ["Stack", "React, Vite, Tailwind, Supabase, MQTT, Node.js, Capacitor"],
        ["Deploy", "GitHub Pages dan Vercel (konfigurasi di repo)"]
      ],
      links: [
        ["Buka demo", "https://ghivee.github.io/Rumisync-iot/"],
        ["Repositori", "https://github.com/Ghivee/Rumisync-iot"]
      ],
      body: [
        "Sapi yang sakit atau stres umumnya telah menunjukkan gejala melalui suhu tubuh, pola mengunyah, dan gerak sebelum peternak sempat mengamatinya, terutama pada kawanan besar yang tidak memungkinkan pemeriksaan individual setiap jam. Rumisync mengubah gejala tersebut menjadi data terukur yang dapat dimanfaatkan oleh peternak dan dokter hewan.",
        "## Perangkat dan alur data",
        "Perangkat ESP32 pada atau di dekat setiap hewan mengukur suhu tubuh, suara kunyah, dan tag kedekatan BLE. Layanan Node.js menerima aliran data MQTT tersebut dan menyimpannya ke Supabase, yang selanjutnya ditampilkan oleh dasbor React.",
        "## Fitur",
        "- Dasbor dengan pembacaan langsung untuk setiap hewan sehingga kondisi satu sapi dapat diperiksa tanpa bergantung pada rata-rata kawanan",
        "- Skor kesehatan gabungan (GHSI) yang dihitung berdasarkan aturan di `Panduan/kode kesehatan.txt`",
        "- Formulasi pakan dengan baseline metana (CH4) per ras, kombinasi beberapa jenis pakan, dan pengoptimal pakan berbasis AI",
        "- Kontrol sistem yang mencakup posisi kamera dan pemindai pada rel, jumlah sapi per segmen rel, kekuatan sinyal (RSSI) untuk mendeteksi pelemahan koneksi BLE, dan log sistem langsung",
        "## Teknologi",
        "Sistem ini menggunakan React, Vite, Tailwind CSS, Radix UI, Supabase (Postgres dan row-level security), MQTT, serta Node.js untuk layanan penerima data (`mqtt-backend/`, dengan `railway.toml` untuk Railway). Capacitor memungkinkan kode yang sama dikemas sebagai aplikasi mobile. Frontend dideploy melalui GitHub Actions."
      ]
    },
    {
      id: "gent-vision",
      category: "web",
      title: "GENT-Vision",
      tags: "React · TypeScript · Kolorimetri",
      summary: "Aplikasi pemindai warna stiker indikator kesegaran daging melalui kamera ponsel.",
      accent: "#c2185b",
      bg: "#ffffff",
      cover: "assets/img/projects/gentvision-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/gentvision-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/gentvision-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, pengolahan citra"],
        ["Stack", "React, TypeScript, Vite, Chart.js, Tailwind"],
        ["Deploy", "Vercel dan GitHub Pages"]
      ],
      links: [
        ["Buka aplikasi", "https://gentvision.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/gentvision"]
      ],
      body: [
        "Stiker GENT merupakan indikator kesegaran berbahan kurkumin dalam pelarut eutektik dalam (DES) dengan biomassa jerami padi. Warnanya berubah seiring menurunnya kesegaran makanan yang ditempeli. GENT-Vision membaca perubahan tersebut melalui kamera ponsel dan mengonversinya menjadi angka sehingga pekerja toko maupun pembeli tidak perlu menafsirkan bagan warna secara manual.",
        "## Cara kerja",
        "- Foto diambil melalui bingkai stensil persegi agar posisi stiker selalu sejajar",
        "- Warna dianalisis di `src/core/colorimetry.ts` dengan mengonversi sRGB menjadi RGB linear, CIE XYZ, lalu CIE Lab, yaitu ruang warna yang lebih mendekati persepsi mata terhadap selisih warna dibandingkan RGB mentah",
        "- Kalibrasi Von Kries dan rata-rata 10 frame mengurangi pengaruh pencahayaan, kemudian pH dan TVB-N diperkirakan berdasarkan spektrum kurkumin-DES",
        "- Tersedia mode retail dan mode konsumen yang keduanya memberikan saran penyimpanan berdasarkan prinsip FEFO (first expired, first out)",
        "- Riwayat pemindaian tersimpan di browser (`localStorage`)",
        "- Laporan PDF memuat foto hasil tangkapan beserta hasil pembacaannya",
        "## Teknologi",
        "Aplikasi ini menggunakan React, TypeScript, Vite, Chart.js, Tailwind, Lucide, dan Oxlint, serta dideploy ke GitHub Pages (`.github/workflows/deploy.yml`) dan Vercel."
      ]
    },
    {
      id: "salmosens",
      category: "iot",
      title: "Salmosens",
      tags: "Next.js · Prisma · Peta",
      summary: "Dasbor hasil uji Salmonella dari perangkat sensor, dilengkapi peta sebaran dan laporan.",
      accent: "#0288d1",
      bg: "#eff8ff",
      cover: "assets/img/projects/salmosens-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/salmosens-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/salmosens-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "IoT, keamanan pangan"],
        ["Stack", "Next.js, TypeScript, Tailwind, shadcn/ui, Prisma, SQLite"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka situs", "https://salmosens-web.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/Salmosens-web"]
      ],
      body: [
        "Hasil uji keamanan pangan memberikan manfaat apabila diterima oleh pihak yang berwenang mengambil tindakan. Salmosens merupakan dasbor web untuk perangkat sensor pendeteksi Salmonella pada makanan. Setiap pembacaan tersimpan sebagai catatan yang dapat dicari dan dipetakan, disertai gambaran sebaran kontaminasi.",
        "## Data yang dicatat",
        "- Jenis sampel (ayam, telur, susu mentah, atau daging sapi) beserta nilai CFU",
        "- Hasil positif atau negatif, koordinat GPS, serta nama lokasi",
        "- Tingkat baterai saat pengujian dan varian perangkat (`HOME` atau `PRO`) karena kalibrasi keduanya berbeda",
        "## Peran pengguna",
        "Peran `GOVERNMENT` ditujukan bagi regulator yang memerlukan gambaran dari banyak penguji, `PRO` bagi penguji profesional, dan `HOME` bagi rumah tangga. Setiap peran memiliki akses ke bagian data yang berbeda.",
        "## API",
        "Tersedia `/api/tests` untuk catatan uji, `/api/alerts` untuk hasil yang memerlukan perhatian, `/api/stats` untuk data agregat, dan `/api/report` untuk pembuatan laporan."
      ]
    },
    {
      id: "saratrasaaa",
      category: "web",
      title: "SaratRasaaa Web",
      tags: "React · Prisma · Supabase",
      summary: "Sistem pendaftaran, pembayaran, dan check-in relawan bagi komunitas sosial pemuda di Banjarnegara.",
      accent: "#ec407a",
      bg: "#fff6f1",
      cover: "assets/img/projects/saratrasaaa-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/saratrasaaa-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/saratrasaaa-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, komunitas"],
        ["Stack", "React, TypeScript, Prisma, Tailwind, Supabase"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka situs", "https://saratrasa.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/SaratRasaaa-Web"]
      ],
      body: [
        "Data relawan umumnya tersebar di formulir, spreadsheet, catatan pembayaran, dan grup WhatsApp yang terpisah. SaratRasaaa Web mengintegrasikan pendaftaran, pembayaran, check-in, dan penghargaan relawan dalam satu aplikasi, dilengkapi panel admin bagi panitia.",
        "## Fitur",
        "- Pendaftaran menggunakan OTP agar terhubung dengan nomor telepon aktif. Halaman cek status memungkinkan pendaftar memantau prosesnya secara mandiri",
        "- Pembayaran dilakukan melalui unggahan bukti bayar yang dikonfirmasi admin atau konfirmasi otomatis lewat webhook YoBasePay yang diamankan dengan shared secret dan allowlist IP",
        "- Pada hari pelaksanaan, relawan mengunggah swafoto untuk check-in guna memastikan kesesuaian antara peserta yang hadir dan yang mendaftar",
        "- Notifikasi WhatsApp melalui Fonnte, termasuk siaran massal dengan templat nama (`{nama}` digantikan dengan nama panggilan penerima)",
        "- Panel admin untuk mengelola acara dengan urutan yang dapat disesuaikan, aksi massal pada daftar pendaftar, catatan keuangan, dan testimoni",
        "- Halaman publik yang memuat papan peringkat relawan, riwayat, galeri foto acara, dan statistik",
        "## Penanganan gangguan basis data",
        "Supabase menjeda proyek gratis yang lama tidak aktif. Dalam kondisi tersebut, aplikasi menampilkan pemberitahuan pemeliharaan sebagai pengganti pesan galat teknis. Setiap halaman juga memiliki metadata SEO agar tautan yang dibagikan tampil dengan pratinjau."
      ]
    },
    {
      id: "tofu-heal",
      category: "web",
      title: "Tofu-Heal",
      tags: "Kamera · Warna · pH luka",
      summary: "Aplikasi estimasi pH luka dari foto sensor kurkumin yang diproses langsung di browser.",
      accent: "#10b981",
      bg: "#f8fdf9",
      cover: "assets/img/projects/tofuheal-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/tofuheal-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/tofuheal-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, pengolahan citra"],
        ["Stack", "React, Tailwind, TensorFlow.js"],
        ["Status", "Prototipe riset, bukan alat medis"],
        ["Deploy", "GitHub Pages"]
      ],
      links: [
        ["Buka aplikasi", "https://ghivee.github.io/TofuHeal-web/"],
        ["Repositori", "https://github.com/Ghivee/TofuHeal-web"]
      ],
      body: [
        "Kurkumin berubah warna mengikuti pH, yaitu kuning cerah pada kondisi asam, lalu bergeser menjadi oranye dan merah ketika pH meningkat. Perubahan tersebut dapat memberikan gambaran mengenai kondisi luka dalam proses penyembuhan. Tofu-Heal memandu pengguna memotret sensor di atas luka, kemudian menghitung pH berdasarkan warnanya.",
        "Aplikasi ini merupakan prototipe riset, bukan alat medis, dan tidak menggantikan saran tenaga kesehatan.",
        "## Metode analisis",
        "- Kamera dilengkapi stensil agar sensor selalu terbingkai secara konsisten. Metrik kalibrasi RGB ditampilkan langsung sehingga foto yang kurang layak dapat dikenali sebelum analisis dijalankan",
        "- Warna dikoreksi ke iluminan putih acuan D65 agar pH yang sama terbaca konsisten, baik di dalam ruangan maupun di bawah sinar matahari",
        "- Piksel yang terlalu terang atau terlalu gelap akibat silau dan bayangan dikeluarkan sebelum hue dihitung",
        "- Hue dipetakan ke rentang pH 4 sampai 10 yang wajar untuk luka. Nilai di luar rentang tersebut dibatasi, bukan diperkirakan",
        "- Nilai pH dikonversi menjadi label, misalnya \"luka sehat\" atau \"waspada\", beserta tingkat keyakinan. Apabila warna terlalu pudar, aplikasi menampilkan pesan galat, bukan angka yang berpotensi menyesatkan",
        "- Setiap analisis tersimpan di `localStorage` dan dapat dihapus sehingga tren selama beberapa kali penggantian perban dapat diamati"
      ]
    },
    {
      id: "bilova",
      category: "web",
      title: "Bilova",
      tags: "React · Supabase · RLS",
      summary: "Aplikasi pendamping konsumsi antibiotik bagi pasien, dilengkapi dasbor admin untuk dokter atau apoteker.",
      accent: "#0e7490",
      bg: "#f3e6f6",
      cover: "assets/img/projects/bilova-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/bilova-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/bilova-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, kesehatan"],
        ["Stack", "React, Vite, Tailwind, Supabase (Postgres, Auth)"],
        ["Deploy", "GitHub Pages"]
      ],
      links: [
        ["Buka aplikasi", "https://ghivee.github.io/Bilova-web/"],
        ["Repositori", "https://github.com/Ghivee/Bilova-web"]
      ],
      body: [
        "Penghentian antibiotik terlalu dini dan dosis yang terlewat termasuk penyebab utama resistansi bakteri. Pengobatan selama beberapa hari juga rentan terlupa apabila hanya mengandalkan ingatan. Bilova menyediakan jadwal, konfirmasi dosis dengan satu ketukan, dan pencatatan gejala bagi pasien. Dokter atau apoteker (admin) dapat meninjau data tersebut serta mengelola materi edukasi dan kuis.",
        "## Fitur",
        "- Pasien dan admin mendaftar serta masuk melalui Supabase Auth, dengan reset kata sandi lewat email. Setelah masuk, aplikasi membaca kolom `role` pada tabel `profiles` dan mengarahkan pengguna ke beranda pasien atau dasbor admin",
        "- Konfirmasi dosis tercatat di `compliance_logs` dan secara otomatis mengurangi sisa stok obat",
        "- Catatan gejala di `symptom_logs` menyediakan lini masa bagi dokter sehingga evaluasi tidak hanya bergantung pada ingatan pasien saat kontrol",
        "- Admin mengelola artikel dan kuis sebagai materi edukasi",
        "- Dasbor admin memuat data pasien, riwayat kepatuhan, artikel, dan kuis tanpa memerlukan akses langsung ke basis data",
        "## Arsitektur",
        "Aplikasi ini tidak memerlukan server khusus. Aplikasi React membaca dan menulis langsung ke Supabase melalui klien JavaScript, sedangkan row-level security Postgres (di `database/schema.sql`) mengatur hak akses dan perubahan data."
      ]
    },
    {
      id: "pantau-tokder",
      category: "web",
      title: "Pantau Tokder",
      tags: "Express · PostgreSQL · OAuth",
      summary: "Sistem internal bagi tim konten channel budidaya cabai yang mencakup analitik video, absensi, afiliasi, dan publikasi multi-platform.",
      accent: "#f59e0b",
      bg: "#f3f2f7",
      cover: "assets/img/projects/pantautokder-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/pantautokder-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/pantautokder-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, alat internal"],
        ["Stack", "Express, PostgreSQL, Vite, Vercel, Vercel Blob"],
        ["Status", "Aplikasi privat (halaman masuk saja yang publik)"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Halaman masuk", "https://tokder.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/Pantau-Tokder"]
      ],
      body: [
        "Sebelum aplikasi ini tersedia, tim memantau performa channel, absensi staf, dan penghasilan afiliasi melalui beberapa sistem yang terpisah. Pantau Tokder mengintegrasikan analitik, catatan kerja staf, tautan afiliasi, dan publikasi multi-platform dalam satu akses masuk, dengan tampilan yang berbeda bagi pemilik dan staf. Backend berupa API Express dengan Postgres, frontend berupa aplikasi Vite statis, dan keduanya berjalan di Vercel.",
        "## Fitur",
        "- Analitik beberapa channel YouTube secara bersamaan, dengan CTR dari YouTube Reporting API (bukan perkiraan), perbandingan antarchannel, dan grafik tren",
        "- Rekomendasi konten berbasis data aktual, yaitu pencarian YouTube terkini, video internal yang terbukti menghasilkan penjualan, dan produk afiliasi yang memberikan pendapatan",
        "- Pelacak tautan keluar, impor CSV bagi platform yang hanya menyediakan ekspor spreadsheet, dan daftar produk teratas beserta nominal rupiah",
        "- Dasbor harian staf, absensi yang diverifikasi melalui IP Wi-Fi kantor dan GPS, jam kerja, hari libur, penggajian, cuti dan klaim, serta tampilan kinerja",
        "- Pemilik memiliki akses ke pendapatan dan pengaturan, sedangkan staf hanya dapat mengakses datanya sendiri",
        "- Satu unggahan dapat dipublikasikan ke TikTok, Instagram, Facebook, dan YouTube. Berkas diunggah satu kali ke Vercel Blob, dan setiap publikasi disimpan sebagai draf hingga diterbitkan secara eksplisit",
        "Sebagai sistem internal, hanya halaman masuk yang dapat diakses oleh publik."
      ]
    },
    {
      id: "kopi-kenteng",
      category: "web",
      title: "Kopi Kenteng",
      tags: "Next.js · Prisma · AI chat",
      summary: "Situs brand kopi lokal dengan panel admin, promo, blog, dan layanan tanya jawab berbasis LLM.",
      accent: "#7c4a2d",
      bg: "#faf5ef",
      cover: "assets/img/projects/kopikenteng-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/kopikenteng-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/kopikenteng-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, brand lokal"],
        ["Stack", "Next.js, TypeScript, Tailwind, shadcn/ui, Prisma, PostgreSQL, Supabase"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka situs", "https://kopikenteng.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/KopiKenteng"]
      ],
      body: [
        "Situs resmi Kopi Kenteng, brand kopi lokal dari Banjarnegara. Selain katalog, situs ini memuat promo, testimoni, blog, FAQ, dan area admin sehingga seluruh konten dapat diperbarui tanpa menyunting kode.",
        "## Fitur dan konten",
        "- Halaman publik mencakup beranda, blog, FAQ, kebijakan privasi, syarat dan ketentuan, serta sitemap dan robots",
        "- Konten tersimpan di Postgres melalui Prisma. `Product`, `Promo`, `Testimonial`, dan `SiteSettings` dapat diubah tanpa kode, sedangkan `AdminUser` menyimpan akun yang berwenang mengubahnya",
        "- Area admin dengan autentikasi JWT yang terpisah dari situs publik",
        "- Rute chat (`src/app/api/chat`) menggunakan Vercel AI SDK dan memanggil endpoint Groq yang kompatibel dengan OpenAI. Pertanyaan mengenai menu, jam buka, atau lokasi dapat dijawab secara otomatis",
        "- `seed.js` dan `data/legacy-products.json` memigrasikan katalog dari versi situs sebelumnya",
        "`legacy/vite-version/` menyimpan versi situs React dan Vite terdahulu yang digabungkan ke repositori ini beserta riwayat commit-nya."
      ]
    },
    {
      id: "bbb-id",
      category: "web",
      title: "BBB.id",
      tags: "Supabase · Pembayaran · Serverless",
      summary: "Marketplace barang bekas bagi mahasiswa Magelang dengan dukungan pembayaran online.",
      accent: "#d97706",
      bg: "#f7f7f7",
      cover: "assets/img/projects/bbb-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/bbb-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/bbb-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, marketplace"],
        ["Stack", "HTML, JavaScript, Tailwind CLI, Vercel Functions, Supabase, YoBasePay"],
        ["Deploy", "Vercel, domain bakulbarangbekas.my.id"]
      ],
      links: [
        ["Buka situs", "https://bakulbarangbekas.my.id"],
        ["Repositori", "https://github.com/Ghivee/BBB"]
      ],
      body: [
        "Marketplace bagi mahasiswa Magelang untuk memperjualbelikan barang bekas dengan sesama mahasiswa di kampusnya, sebagai alternatif dari situs iklan umum yang identitas lawan transaksinya sulit dipastikan.",
        "## Fitur",
        "- Pendaftaran, akses masuk, dan reset kata sandi melalui Supabase Auth. Profil memuat kampus, nomor telepon, dan tahun masuk",
        "- Halaman jelajah, halaman detail produk, dan formulir pemasangan barang",
        "- Pembeli memesan dan membayar melalui YoBasePay. Rute `api/payments/webhook.js` memverifikasi tanda tangan HMAC-SHA256 pada callback terhadap shared secret sebelum menandai pesanan sebagai lunas",
        "- Dasbor yang memuat barang dan pesanan milik pengguna",
        "## Pertimbangan arsitektur",
        "Sistem ini tidak memerlukan server yang berjalan terus-menerus. Halaman HTML memanggil fungsi serverless di `api/` (daftar produk, pembuatan pesanan, pembuatan pembayaran, dan seterusnya) yang dijalankan Vercel sesuai kebutuhan. Pendekatan ini menekan biaya hosting untuk lalu lintas yang rendah dan tidak menentu, sementara Postgres dan row-level security Supabase memisahkan data antarmahasiswa."
      ]
    },
    {
      id: "zoonocheck",
      category: "edukasi",
      title: "ZoonoCheck",
      tags: "PWA · Statis · Offline",
      summary: "Ensiklopedia zoonosis bagi pemilik kucing atau anjing yang dapat diakses tanpa koneksi internet.",
      accent: "#e11d48",
      bg: "#faf6ea",
      cover: "assets/img/projects/zoonocheck-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/zoonocheck-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/zoonocheck-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Edukasi kesehatan"],
        ["Stack", "HTML, CSS, JavaScript, Python (generator halaman), PWA"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka situs", "https://zoonocheck.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/zoonocheck"]
      ],
      body: [
        "Zoonosis adalah penyakit yang dapat menular antara hewan dan manusia. Rumah tangga yang memelihara kucing atau anjing termasuk kelompok paling berisiko, tetapi jarang memperoleh penjelasan dalam bahasa yang mudah dipahami. ZoonoCheck merupakan situs statis tanpa backend yang tetap dapat diakses secara offline setelah dipasang sebagai PWA.",
        "Kontennya merupakan draf edukasi yang belum ditinjau oleh dokter hewan atau tenaga medis sehingga tidak dapat dijadikan saran medis atau veteriner.",
        "## Fitur dan konten",
        "- Halaman ensiklopedia untuk tiga zoonosis yang umum pada hewan peliharaan dan sering disalahpahami, yaitu dermatofitosis (kurap), toksokariasis, dan toksoplasmosis",
        "- Skrining risiko melalui 7 pertanyaan singkat untuk menilai tingkat paparan di rumah",
        "- Pengingat kebiasaan bersih yang dirancang untuk dilakukan secara berkala",
        "- Service worker dan manifest agar situs dapat dipasang dan digunakan secara offline, dilengkapi sitemap dan halaman 404 khusus",
        "- Data skrining tersimpan di perangkat, dan halaman menegaskan bahwa 0 data dikirim ke server",
        "## Teknis",
        "URL menggunakan path asli tanpa `#`, dan tautan lama berformat hash dialihkan secara otomatis. Halaman dihasilkan dari `tools/template.html` melalui `tools/build.py`. Spesifikasi kebutuhan perangkat lunak tersedia di `docs/SRS.pdf`."
      ]
    },
    {
      id: "claros",
      category: "edukasi",
      title: "Claros",
      tags: "React · Recharts · Tanpa server",
      summary: "Platform latihan evaluasi keyakinan dan berpikir kritis yang berjalan sepenuhnya di browser.",
      accent: "#6d5dfc",
      bg: "#161518",
      cover: "assets/img/projects/claros-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/claros-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/claros-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Web, edukasi"],
        ["Stack", "React, Vite, React Router, Recharts, Tailwind"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka aplikasi", "https://claros-xi.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/Claros-web"]
      ],
      body: [
        "Claros menyediakan latihan untuk mengevaluasi keyakinan pribadi dan mengasah penalaran. Platform ini berfokus pada kesalahan berpikir yang kerap diperkuat oleh media sosial dan algoritma, yaitu bias konfirmasi, groupthink, dan asumsi yang tidak pernah diuji.",
        "## Modul",
        "- Dashboard: ringkasan audit beserta skor sebelumnya",
        "- Belief Audit: mencatat satu keyakinan, kemudian menelusuri asal dan tingkat kekuatannya",
        "- Critical Gym: tantangan steel-manning, yaitu menyusun versi terkuat dari argumen yang tidak disetujui, serta simulator skenario berbentuk pohon dialog untuk melatih penanganan bias kognitif",
        "- Origin Map: memetakan sumber setiap keyakinan terhadap tingkat keyakinannya sehingga pola seperti keyakinan tinggi dengan sumber lemah dapat dikenali",
        "- Clarity Score: skor perubahan peta keyakinan antarsesi",
        "## Privasi",
        "Seluruh proses berjalan di browser. Jawaban dinilai oleh rutin lokal dan disimpan di `localStorage`. Aplikasi ini tidak memerlukan akun maupun server, dan tidak ada data yang keluar dari browser."
      ]
    },
    {
      id: "nutrisea",
      category: "edukasi",
      title: "NutriSea",
      tags: "React · Supabase · Stunting",
      summary: "Konsep pangan fungsional berupa permen jeli dari fauna laut, beserta landing page dan aplikasi pemantauan gizi anak.",
      accent: "#0891b2",
      bg: "#e9f8ff",
      cover: "assets/img/projects/nutrisea-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/nutrisea-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/nutrisea-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Edukasi, kesehatan"],
        ["Stack", "React, Vite, Tailwind, Radix UI, Framer Motion, Supabase"],
        ["Deploy", "Vercel (landing page)"]
      ],
      links: [
        ["Buka landing page", "https://nutrisea-platform.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/NutriSea"]
      ],
      body: [
        "NutriSea memadukan gagasan produk dengan permasalahan yang ingin ditangani, yaitu stunting pada anak di Indonesia yang sebagian besar disebabkan oleh kekurangan protein dan mikronutrien pada masa awal kehidupan. Produknya berupa permen jeli pangan fungsional dari fauna laut yang menghadirkan protein ikan dalam bentuk yang disukai anak. Repositori ini memuat dua proyek web pendukungnya.",
        "## Komponen proyek",
        "- `landing/`: situs pengenalan produk dan gagasannya bagi calon pelanggan, mitra, atau juri (React, Vite, Tailwind, Radix UI, Framer Motion)",
        "- `webapp/`: aplikasi pemantauan dengan akun orang tua dan area admin untuk data balita, data pasien, konten edukasi, pemantauan kepatuhan, dan kuis (React, Vite, React Router, Supabase)",
        "`webapp/` dikembangkan berdasarkan kode Bilova karena kesamaan polanya, yaitu aplikasi pemantauan bagi pasien yang dilengkapi dasbor admin. Riwayat commit Bilova turut disertakan."
      ]
    },
    {
      id: "kidzy-daily",
      category: "edukasi",
      title: "Kidzy Daily",
      tags: "Statis · IndexedDB · SHA-256",
      summary: "Situs pendamping video lomba tentang kesehatan ginjal anak dalam dua bahasa, tanpa backend.",
      accent: "#f97316",
      bg: "#feeedf",
      cover: "assets/img/projects/kidzy-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/kidzy-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/kidzy-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Edukasi kesehatan"],
        ["Stack", "HTML, CSS, modul ES, IndexedDB"],
        ["Deploy", "Vercel"]
      ],
      links: [
        ["Buka situs", "https://kidzydaily.vercel.app"],
        ["Repositori", "https://github.com/Ghivee/kidzy-daily"]
      ],
      body: [
        "Kidzy Daily dikembangkan sebagai pendamping video lomba tentang kesehatan ginjal anak. Seluruh fitur yang disampaikan dalam narasi video (adegan 1 sampai 8) berfungsi penuh dan bukan sekadar mockup. Situs ini sepenuhnya statis, tanpa proses build, server, atau basis data, serta tersedia dalam bahasa Inggris (bawaan) dan Indonesia.",
        "## Halaman",
        "- Cerita: pertanyaan pembuka, interaksi memberi makan maskot Kidzy dengan menyeret, dan penjelasan cara kerja ginjal",
        "- Check-in: alur menyerupai kafe untuk memilih minuman, makanan, dan item apotek, dilanjutkan dengan \"Kidney Receipt\" yang merangkum pilihan, saran pengganti, dan hasil perhitungan",
        "- Kebiasaan: empat kebiasaan yang dapat dilacak, masing-masing dilengkapi skrip singkat, solusi, status hari ini, dan kartu data bersumber",
        "- Saya: riwayat 30 hari, check-up berdasarkan usia dan faktor risiko, Streak Card PNG 1080x1350 yang dapat diunduh atau dibagikan, serta pencadangan dan pemulihan data",
        "- Sumber: daftar sumber bernomor yang sesuai dengan kartu data pada video",
        "## Penyimpanan dan integritas data",
        "Karena tidak menggunakan server, data tersimpan di perangkat pengunjung dengan IndexedDB sebagai salinan utama dan `localStorage` sebagai cermin, kemudian keduanya dibandingkan saat halaman dimuat. Setiap entri dirantai ke entri sebelumnya menggunakan hash SHA-256 (\"ledger\"). Perubahan data secara langsung melalui DevTools akan memutus rantai tersebut sehingga dapat terdeteksi."
      ]
    },
    {
      id: "banding-in",
      category: "mobile",
      title: "Banding.in",
      tags: "Flutter · Firebase",
      summary: "Aplikasi Flutter untuk membandingkan harga barang bekas antarmahasiswa di kampus yang sama.",
      accent: "#2563eb",
      cover: "",
      gallery: [],
      meta: [
        ["Kategori", "Mobile"],
        ["Stack", "Flutter, Firebase (Auth, Firestore, Storage)"]
      ],
      links: [
        ["Repositori", "https://github.com/Ghivee/Banding.in-Mobile"]
      ],
      body: [
        "Banding.in (dari kata \"membandingkan\") membantu mahasiswa menilai kewajaran harga barang bekas dengan meninjau penawaran mahasiswa lain di kampusnya. Gagasannya sejalan dengan BBB.id, yaitu transaksi dalam lingkungan tepercaya, tetapi berfokus pada perbandingan harga, bukan alur marketplace secara lengkap.",
        "## Fitur",
        "- Pemasangan barang beserta harga dan foto",
        "- Penjelajahan dan penyaringan barang yang dipasang mahasiswa lain",
        "- Chat dengan penjual sebelum mengambil keputusan, dengan riwayat yang tersimpan",
        "## Teknis",
        "Aplikasi ini menggunakan Firebase Authentication, Cloud Firestore, dan Cloud Storage untuk gambar. `image_picker` digunakan untuk mengunggah foto, sedangkan `cached_network_image` mencegah pengunduhan ulang foto saat halaman digulir. Aturan keamanan di `firestore.rules` dan `storage.rules` mencegah pengguna membaca atau mengubah data pribadi pengguna lain."
      ]
    },
    {
      id: "before-the-bite",
      category: "edukasi",
      title: "Before the Bite",
      tags: "HTML · CSS · JavaScript",
      summary: "Panduan interaktif pencegahan rabies dalam satu halaman web statis.",
      accent: "#b91c1c",
      bg: "#eaeff5",
      cover: "assets/img/projects/beforethebite-v2-desktop.jpg",
      gallery: [
        ["Desktop", "assets/img/projects/beforethebite-v2-desktop.jpg", 2160, 1350],
        ["Mobile", "assets/img/projects/beforethebite-v2-mobile.jpg", 824, 1786]
      ],
      meta: [
        ["Kategori", "Edukasi kesehatan"],
        ["Stack", "HTML, CSS, JavaScript (tanpa build)"],
        ["Deploy", "GitHub Pages"]
      ],
      links: [
        ["Buka panduan", "https://ghivee.github.io/beforethebite/"],
        ["Repositori", "https://github.com/Ghivee/beforethebite"]
      ],
      body: [
        "Rabies hampir selalu berakibat fatal setelah gejalanya muncul, tetapi hampir sepenuhnya dapat dicegah apabila ditangani tepat waktu. Oleh karena itu, panduan ini disusun berdasarkan tiga momen yang menentukan, bukan sebagai kumpulan fakta semata.",
        "## Fitur dan konten",
        "- Pemilihan peran, misalnya pemilik hewan atau korban gigitan, sebagai langkah awal",
        "- Alur tiga tahap, yaitu sebelum terpapar, saat berinteraksi dengan hewan, dan setelah terpapar",
        "- Pengatur waktu cuci luka sesuai dengan durasi pencucian yang dianjurkan",
        "- Pemeriksa mitos dan fakta dengan validasi jawaban untuk meluruskan kesalahpahaman yang menyebabkan penundaan penanganan",
        "- Langkah komitmen yang harus diselesaikan sebelum alur berlanjut, serta bilah navigasi bertahap yang menunjukkan kemajuan",
        "Seluruh teks disajikan dalam bahasa Indonesia."
      ]
    }
  ]
};
