/* =====================================================================
   DATA PORTOFOLIO — UBAH KONTEN DI SINI
   photoUrl   : lokasi foto (default: assets/foto-julia.png)
   cvImageUrl : lokasi gambar CV (default: assets/cv-julia.png)
   Tambahkan ?edit di URL untuk memunculkan tombol unggah dan pengaturan.
   ===================================================================== */
const PORTFOLIO_DATA = {
  profile: {
    name: "Julia Rahayu Hiqmatiar",
    email: "juliarahayuu12@gmail.com",
    whatsappNumber: "6285184625804",
    photoUrl: "assets/foto-julia.png",
    cvImageUrl: "assets/cv-julia.png"
  },

  projects: [
    {
      id: "PRJ-01",
      name: "log.siaitbtuban",
      client: "PT Metoda Sinergi Indonesia",
      category: "Perusahaan",
      color: "#C5E800",
      clipColor: "#FFD43B",
      hl1Big: "Real-time",
      hl1Sub: "Absensi berbasis lokasi",
      hl2Big: "Terpusat",
      hl2Sub: "Rekap kehadiran karyawan",
      stack: ["Laravel", "Metode Waterfall"],
      why: "Kehadiran karyawan masih sulit dipantau dari satu tempat dan lambat direkap. Perusahaan perlu memastikan karyawan benar-benar hadir di lokasi kerja.",
      how: "Aplikasi web absensi real-time berbasis lokasi. Data kehadiran langsung terkumpul di satu sistem sehingga bisa dipantau dan direkap kapan saja. Pengembangan dilakukan secara bertahap dengan metode Waterfall.",
      icon: "map"
    },
    {
      id: "PRJ-02",
      name: "warungsate",
      client: "Warung Sate Pojok Mbah Ngasiyo",
      category: "UMKM",
      color: "#74D8FF",
      clipColor: "#FF99C8",
      hl1Big: "POS & Order",
      hl1Sub: "Katalog, kasir & self-order",
      hl2Big: "Multi-cabang",
      hl2Sub: "Pilih cabang & denah lokasi",
      stack: ["Laravel", "Metode RAD"],
      why: "Pemesanan dan pencatatan transaksi masih menyulitkan pelanggan maupun kasir, terutama saat pesanan ramai dan usaha memiliki lebih dari satu cabang.",
      how: "Aplikasi web berisi katalog menu, kasir (POS), fitur self-order untuk pelanggan, pemilihan cabang, denah lokasi, dan pencatatan transaksi. Metode RAD dipilih agar fitur bisa diuji dan diperbaiki bersama pemilik usaha dengan cepat.",
      icon: "store"
    },
    {
      id: "PRJ-03",
      name: "SIPENHA",
      client: "SMA Negeri 1 Bangilan",
      category: "Akademik",
      color: "#FF99C8",
      clipColor: "#74D8FF",
      hl1Big: "Multi-role",
      hl1Sub: "Akses sesuai peran pengguna",
      hl2Big: "Nilai",
      hl2Sub: "Harian, UTS, remedial, UAS",
      stack: ["Laravel", "MySQL", "Metode Waterfall"],
      why: "Absensi siswa, rekap nilai, dan pengumuman sekolah dikelola terpisah sehingga guru, siswa, dan pihak sekolah sulit mendapatkan informasi yang sama.",
      how: "Aplikasi web akademik dengan beberapa peran pengguna. Modul absensi siswa, rekap nilai (harian, UTS, remedial, UAS), dan pengumuman sekolah digabung dalam satu sistem. Antarmuka dibangun dengan HTML, CSS, dan JavaScript.",
      icon: "school"
    },
    {
      id: "PRJ-04",
      name: "ukmkewirausahaan",
      client: "UKM Kewirausahaan ITB Tuban",
      category: "Organisasi",
      color: "#FFD43B",
      clipColor: "#C5E800",
      hl1Big: "Katalog & POS",
      hl1Sub: "Penjualan & cek resi",
      hl2Big: "Terpadu",
      hl2Sub: "Anggota, inventaris & galeri",
      stack: ["Laravel", "MySQL"],
      why: "Data anggota, inventaris, agenda, dan penjualan produk masih tersebar sehingga pengurus kesulitan melihat kondisi organisasi dalam satu tempat.",
      how: "Portal web organisasi yang memuat katalog dan penjualan produk (POS), fitur cek resi, data dan pendaftaran anggota, pencatatan inventaris tahunan, agenda, serta galeri kegiatan.",
      icon: "users"
    },
    {
      id: "PRJ-05",
      name: "SITAWAK",
      client: "KUA Kecamatan Bangilan",
      category: "Instansi",
      color: "#9EF08A",
      clipColor: "#FF99C8",
      hl1Big: "Pencarian publik",
      hl1Sub: "Data tanah wakaf",
      hl2Big: "PDF / Excel",
      hl2Sub: "Ekspor laporan",
      stack: ["PHP", "MySQL", "Metode Waterfall"],
      why: "Data tanah wakaf dan pegawai sulit dicari serta dilaporkan karena masih dikelola secara manual, padahal masyarakat membutuhkan informasi yang cepat.",
      how: "Sistem dengan halaman pencarian publik, fitur CRUD data tanah wakaf dan pegawai, serta ekspor laporan ke PDF dan Excel. Dibangun dengan PHP dan MySQL menggunakan metode Waterfall.",
      icon: "building"
    }
  ],

  admin: [
    { period: "2020–Sekarang", color: "#74D8FF", title: "Admin Jastipahay", desc: "Pengelolaan toko online produk digital (langganan aplikasi, pulsa, token listrik) dan layanan pelanggan melalui Shopee, Lynk.id, Instagram, TikTok, serta WhatsApp." },
    { period: "2023–Sekarang", color: "#FFD43B", title: "Admin Warung Sate Pojok", desc: "Pengelolaan operasional digital, layanan pesanan pelanggan, dan pencatatan harian Warung Sate Pojok Mbah Ngasiyo." },
    { period: "2026–Sekarang", color: "#FF99C8", title: "Admin Jastipahaybot", desc: "Pengelolaan operasional bot layanan pelanggan dan pemrosesan pesanan otomatis." }
  ]
};
