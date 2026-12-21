import type { ClientId } from "@/lib/klien";

/** Role user per klien (demo). Setiap role punya dashboard (/role/<slug>) dan asisten AI (/role/<slug>/ai) sendiri. */
export type Tone = "acc" | "ok" | "warn" | "bad";
export type RoleFlow = { /** foto dari kacamata yang tampil sebelum pertanyaan (public/img/ai/<nama>.jpg) */ photo: string; q: string; a: string; /** kata kunci untuk pertanyaan yang diketik */ match: RegExp; /** judul pendek di sidebar dan riwayat */ label: string };
export type RoleTask = { id: string; title: string; meta: string; note: string; status: string };
export type RoleBoard = {
  eyebrow: string;
  place: string;
  sub: string;
  total: string;
  statuses: { id: string; label: string; tone: Tone }[];
  tasks: RoleTask[];
};
/** Skenario AI lewat kacamata: satu halaman tampilan lensa di /role/<role>/<slug>. */
export type Feature = {
  slug: string;
  name: string;
  scene: "sorting" | "verify" | "damage" | "loading" | "picking" | "handover" | "inspect" | "sop" | "defect" | "repair" | "safety" | "locate" | "count" | "restock" | "tower" | "cabinet" | "power" | "climb";
  tone: Tone;
  /** Kalimat yang diucapkan MOO dan tampil di lensa */
  say: string;
  facts: [string, string][];
  action: { label: string; done: string };
};
export type Role = {
  slug: string;
  no: string;
  name: string;
  ai: string;
  desc: string;
  /** Dua kartu saran di layar AI kosong; memakai flows[0] dan flows[1] */
  cards: [{ title: string; body: string }, { title: string; body: string }];
  features: Feature[];
  flows: RoleFlow[];
  /** Kosong = memakai daftar utama klien (misalnya kurir memakai daftar paket) */
  board?: RoleBoard;
};

const EKSPEDISI_ROLES: Role[] = [
  {
    slug: "sorting-staff",
    no: "01",
    name: "Sorting Staff",
    ai: "AI Parcel Sorting Assistant",
    desc: "Identifikasi resi, tujuan paket, dan jalur sortir.",
    cards: [
      { title: "Scan This Waybill", body: "Read the waybill and destination of this parcel" },
      { title: "Find the Sorting Lane", body: "See which lane this parcel belongs to" },
    ],
    features: [
      {
        slug: "ai-parcel-sorting",
        name: "AI Parcel Sorting",
        scene: "sorting",
        tone: "acc",
        say: "Paket ini tujuan Surabaya. Masukkan ke jalur sortir B.",
        facts: [["Resi", "MX-250131"], ["Tujuan", "Surabaya"], ["Layanan", "Reguler, 1,1 kg"], ["Jalur sortir", "B"]],
        action: { label: "Konfirmasi masuk Jalur B", done: "Paket tercatat di Jalur B" },
      },
    ],
    flows: [
      { label: "Identifikasi Resi", photo: "parcel-250114", match: /(resi|scan|identif)/, q: "Scan resi paket ini.", a: "Resi terbaca: MX-250114, layanan Reguler.\n• Asal: Jakarta Selatan\n• Tujuan: Bandung, Kec. Coblong\n• Berat 2,3 kg, 1 koli\n\nMasukkan ke Jalur D (Bandung Raya)." },
      { label: "Jalur Sortir", photo: "conveyor", match: /(jalur|lane|sortir)/, q: "Paket ini masuk jalur mana?", a: "Jalur D, Bandung Raya. Posisinya di sisi kanan konveyor, gerbang warna biru.\n\nPanah arah sudah tampil di lensa kamu. Truk jalur ini berangkat pukul 14.00 WIB." },
      { label: "Tujuan Paket", photo: "parcel-250114", match: /(tujuan|alamat|kota)/, q: "Ke mana tujuan paket ini?", a: "Tujuan: Jl. Dago No. 88, Kec. Coblong, Bandung 40135. Hub tujuan: Hub Bandung Utara.\n\nKode pos cocok dengan kota tujuan, jadi alamatnya valid." },
      { label: "Paket Salah Jalur", photo: "hub", match: /(salah|nyasar|missort)/, q: "Apakah ada paket yang salah jalur?", a: "Ada 2 paket salah jalur:\n• MX-250131: ada di Jalur C, seharusnya Jalur B (Surabaya)\n• MX-250127: ada di Jalur D, seharusnya Jalur A (Jabodetabek)\n\nPindahkan sebelum truk Jalur C berangkat pukul 13.30 WIB." },
    ],
    board: {
      eyebrow: "Jalur Sortir",
      place: "Area Sortir 1",
      sub: "Hub Jakarta Selatan, shift pagi",
      total: "Jumlah Paket",
      statuses: [
        { id: "antre", label: "Belum Disortir", tone: "acc" },
        { id: "salah", label: "Salah Jalur", tone: "bad" },
        { id: "selesai", label: "Tersortir", tone: "ok" },
      ],
      tasks: [
        { id: "s1", title: "MX-250131", meta: "Surabaya · Reguler · 1,1 kg", note: "Di Jalur C, pindahkan ke Jalur B", status: "salah" },
        { id: "s2", title: "MX-250127", meta: "Depok · Same Day · 0,7 kg", note: "Di Jalur D, pindahkan ke Jalur A", status: "salah" },
        { id: "s3", title: "MX-250114", meta: "Bandung · Reguler · 2,3 kg", note: "Jalur D, Bandung Raya", status: "antre" },
        { id: "s4", title: "MX-250118", meta: "Semarang · Kargo · 14 kg", note: "Jalur E, pakai troli", status: "antre" },
        { id: "s5", title: "MX-250120", meta: "Bekasi · Reguler · 0,9 kg", note: "Jalur A, Jabodetabek", status: "antre" },
        { id: "s6", title: "MX-250102", meta: "Bandung · Reguler · 1,8 kg", note: "Jalur D, selesai 09.52 WIB", status: "selesai" },
      ],
    },
  },
  {
    slug: "warehouse-operator",
    no: "02",
    name: "Warehouse Operator",
    ai: "AI Warehouse Assistant",
    desc: "Panduan lokasi paket, picking, dan verifikasi.",
    cards: [
      { title: "Locate a Parcel", body: "Find the rack where a parcel is stored" },
      { title: "Start Picking", body: "Follow the shortest picking route" },
    ],
    features: [
      {
        slug: "ai-vision-picking",
        name: "AI Vision Picking",
        scene: "picking",
        tone: "acc",
        say: "Ambil paket di Rak B3, baris 2, posisi 14. Jaraknya 18 meter di depan kamu.",
        facts: [["Daftar picking", "PK-081"], ["Resi", "MX-250206"], ["Lokasi", "Rak B3, baris 2, posisi 14"], ["Berat", "3,2 kg, 1 koli"]],
        action: { label: "Tandai sudah diambil", done: "Paket diambil, lanjut ke Rak C2" },
      },
    ],
    flows: [
      { label: "Lokasi Paket", photo: "rack-aisle", match: /(lokasi|di mana|dimana|rak)/, q: "Di mana lokasi paket MX-250206?", a: "Paket MX-250206 ada di Rak B3, baris 2, posisi 14. Jaraknya 18 m dari kamu.\n\nArah jalan sudah tampil di lensa kamu." },
      { label: "Rute Picking", photo: "rack-aisle", match: /(picking|ambil|rute)/, q: "Pandu picking berikutnya.", a: "Daftar picking PK-081, 3 paket. Urutan tercepat:\n1. Rak B1: MX-250201\n2. Rak B3: MX-250206\n3. Rak C2: MX-250219\n\nTotal jarak 42 m, sekitar 4 menit." },
      { label: "Verifikasi Paket", photo: "parcel-250206", match: /(verif|cocok|benar)/, q: "Apakah ini paket yang benar?", a: "Benar. Resi MX-250206 cocok dengan daftar picking PK-081.\n• Berat di data 3,2 kg\n• Jumlah 1 koli\n\nSaya tandai sudah diambil. Lanjut ke Rak C2." },
      { label: "Rak Penuh", photo: "rack-full", match: /(penuh|kapasitas|kosong)/, q: "Rak mana yang hampir penuh?", a: "Rak B3 terisi 94% dan Rak A2 terisi 91%.\n\nUntuk paket masuk berikutnya, pakai Rak D1 yang baru terisi 38%." },
    ],
    board: {
      eyebrow: "Daftar Picking",
      place: "PK-081",
      sub: "Gudang Jakarta Selatan, Zona B dan C",
      total: "Jumlah Paket",
      statuses: [
        { id: "ambil", label: "Perlu Diambil", tone: "acc" },
        { id: "cek", label: "Perlu Verifikasi", tone: "warn" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "w1", title: "MX-250206", meta: "Rak B3 · Baris 2 · Posisi 14", note: "3,2 kg, 1 koli", status: "ambil" },
        { id: "w2", title: "MX-250219", meta: "Rak C2 · Baris 1 · Posisi 05", note: "0,9 kg, 1 koli", status: "ambil" },
        { id: "w3", title: "MX-250222", meta: "Rak C4 · Baris 3 · Posisi 09", note: "Label resi buram, cek ulang", status: "cek" },
        { id: "w4", title: "MX-250201", meta: "Rak B1 · Baris 1 · Posisi 02", note: "Diambil 10.05 WIB", status: "selesai" },
        { id: "w5", title: "MX-250198", meta: "Rak A2 · Baris 4 · Posisi 11", note: "Diambil 09.58 WIB", status: "selesai" },
      ],
    },
  },
  {
    slug: "qc-staff",
    no: "03",
    name: "QC Staff",
    ai: "AI Parcel Inspection",
    desc: "Deteksi kerusakan dan ketidaksesuaian paket.",
    cards: [
      { title: "Inspect This Parcel", body: "Check the packaging for damage" },
      { title: "Compare With Data", body: "Match weight and size with the waybill" },
    ],
    features: [
      {
        slug: "ai-damage-detection",
        name: "AI Damage Detection",
        scene: "damage",
        tone: "bad",
        say: "Terindikasi kerusakan pada sudut kemasan. Ambil foto untuk dokumentasi.",
        facts: [["Resi", "MX-250308"], ["Temuan", "Sudut penyok, sekitar 6 cm"], ["Tingkat", "Sedang"], ["Saran", "Kemas ulang"]],
        action: { label: "Ambil foto", done: "Foto tersimpan di laporan QC-0412" },
      },
    ],
    flows: [
      { label: "Cek Kerusakan", photo: "damaged", match: /(rusak|penyok|sobek|periksa|kondisi)/, q: "Periksa kondisi paket ini.", a: "Saya menemukan 2 masalah di paket MX-250308:\n• Sudut kanan bawah penyok, sekitar 6 cm\n• Lakban atas terbuka sebagian\n\nTingkat kerusakan: sedang. Sarankan kemas ulang sebelum dikirim." },
      { label: "Cek Ketidaksesuaian", photo: "parcel-250308", match: /(sesuai|berat|ukuran|beda)/, q: "Apakah paket ini sesuai dengan datanya?", a: "Ada yang tidak sesuai:\n• Berat di data 2,0 kg, hasil timbang 3,4 kg\n• Ukuran sesuai, 30 x 20 x 15 cm\n\nSelisih berat 1,4 kg. Tahan paket dan konfirmasi ke pengirim." },
      { label: "Buat Laporan QC", photo: "damaged", match: /(laporan|catat|lapor)/, q: "Buat laporan kerusakan paket ini.", a: "Laporan QC-0412 sudah dibuat untuk MX-250308:\n• Kerusakan: penyok dan lakban terbuka\n• Tindakan: kemas ulang\n• Status: menunggu persetujuan supervisor" },
      { label: "Standar Kemasan", photo: "parcel-250308", match: /(standar|kemas|aturan)/, q: "Apa standar kemasan barang pecah belah?", a: "Untuk barang pecah belah:\n1. Bubble wrap minimal 3 lapis\n2. Kardus dobel dengan pengisi di semua sisi\n3. Stiker Fragile di dua sisi\n\nPaket di depan kamu belum punya stiker Fragile." },
    ],
    board: {
      eyebrow: "Inspeksi Paket",
      place: "Meja QC 2",
      sub: "Hub Jakarta Selatan, shift pagi",
      total: "Paket Diperiksa",
      statuses: [
        { id: "rusak", label: "Rusak", tone: "bad" },
        { id: "beda", label: "Tidak Sesuai", tone: "warn" },
        { id: "lolos", label: "Lolos", tone: "ok" },
      ],
      tasks: [
        { id: "q1", title: "MX-250308", meta: "Elektronik · 2,6 kg", note: "Sudut penyok, lakban terbuka", status: "rusak" },
        { id: "q2", title: "MX-250311", meta: "Pakaian · 2,0 kg di data", note: "Hasil timbang 3,4 kg", status: "beda" },
        { id: "q3", title: "MX-250315", meta: "Pecah belah · 1,5 kg", note: "Belum ada stiker Fragile", status: "beda" },
        { id: "q4", title: "MX-250302", meta: "Dokumen · 0,3 kg", note: "Segel utuh, 09.31 WIB", status: "lolos" },
        { id: "q5", title: "MX-250304", meta: "Kosmetik · 0,8 kg", note: "Segel utuh, 09.36 WIB", status: "lolos" },
        { id: "q6", title: "MX-250306", meta: "Buku · 1,9 kg", note: "Segel utuh, 09.44 WIB", status: "lolos" },
      ],
    },
  },
  {
    slug: "outbound-staff",
    no: "04",
    name: "Outbound Staff",
    ai: "AI Shipment Verification",
    desc: "Pencocokan paket dengan manifest keberangkatan.",
    cards: [
      { title: "Match With Manifest", body: "Check if this parcel is on the departure list" },
      { title: "Find Missing Parcels", body: "See what has not been loaded yet" },
    ],
    features: [
      {
        slug: "ai-parcel-verification",
        name: "AI Parcel Verification",
        scene: "verify",
        tone: "bad",
        say: "Nomor resi tidak sesuai dengan manifest. Periksa kembali paket ini.",
        facts: [["Resi", "MX-250420"], ["Manifest truk ini", "MF-1127, Bandung"], ["Terdaftar di", "MF-1131, Semarang"], ["Pindahkan ke", "Dok 5"]],
        action: { label: "Pindahkan ke dok 5", done: "Paket dialihkan ke dok 5" },
      },
      {
        slug: "ai-loading-assistant",
        name: "AI Loading Assistant",
        scene: "loading",
        tone: "acc",
        say: "Paket tujuan Bandung ditempatkan di area yang mudah diakses untuk urutan pengiriman berikutnya.",
        facts: [["Resi", "MX-250409"], ["Tujuan", "Bandung"], ["Truk", "B 9127 KXA, dok 3"], ["Posisi muat", "Dekat pintu, sisi kanan"]],
        action: { label: "Konfirmasi sudah dimuat", done: "Paket tercatat dimuat" },
      },
    ],
    flows: [
      { label: "Cocokkan Manifest", photo: "parcel-250402", match: /(manifest|cocok|cek paket)/, q: "Cocokkan paket ini dengan manifest.", a: "Cocok. MX-250402 ada di manifest MF-1127, tujuan Hub Bandung Utara.\n\nMuat ke truk B 9127 KXA, dok 3. Sudah dimuat 3 dari 5 paket." },
      { label: "Paket Belum Dimuat", photo: "truck", match: /(belum|kurang|hilang)/, q: "Paket apa yang belum dimuat?", a: "Masih ada 2 paket di manifest MF-1127 yang belum dimuat:\n• MX-250409: terakhir discan di Jalur D\n• MX-250412: terakhir discan di Meja QC 2\n\nTruk berangkat pukul 14.00 WIB." },
      { label: "Paket di Luar Manifest", photo: "parcels", match: /(luar|tidak ada|salah)/, q: "Apakah ada paket yang tidak ada di manifest?", a: "Ada 1 paket: MX-250420. Tujuannya Semarang dan terdaftar di manifest MF-1131, dok 5.\n\nTurunkan dari truk ini dan pindahkan ke dok 5." },
      { label: "Jadwal Keberangkatan", photo: "truck", match: /(jadwal|berangkat|jam)/, q: "Kapan truk ini berangkat?", a: "Truk B 9127 KXA berangkat pukul 14.00 WIB dari dok 3 ke Hub Bandung Utara. Perkiraan tiba pukul 17.15 WIB." },
    ],
    board: {
      eyebrow: "Manifest Keberangkatan",
      place: "MF-1127, Bandung",
      sub: "Dok 3, truk B 9127 KXA, berangkat 14.00 WIB",
      total: "Paket Dicek",
      statuses: [
        { id: "belum", label: "Belum Dimuat", tone: "warn" },
        { id: "luar", label: "Di Luar Manifest", tone: "bad" },
        { id: "muat", label: "Sudah Dimuat", tone: "ok" },
      ],
      tasks: [
        { id: "o1", title: "MX-250420", meta: "Semarang · 4,0 kg", note: "Milik manifest MF-1131, dok 5", status: "luar" },
        { id: "o2", title: "MX-250409", meta: "Bandung · 1,2 kg", note: "Terakhir discan di Jalur D", status: "belum" },
        { id: "o3", title: "MX-250412", meta: "Bandung · 0,6 kg", note: "Terakhir discan di Meja QC 2", status: "belum" },
        { id: "o4", title: "MX-250402", meta: "Bandung · 2,8 kg", note: "Dimuat 10.22 WIB", status: "muat" },
        { id: "o5", title: "MX-250404", meta: "Cimahi · 1,4 kg", note: "Dimuat 10.18 WIB", status: "muat" },
        { id: "o6", title: "MX-250405", meta: "Bandung · 7,5 kg", note: "Dimuat 10.15 WIB", status: "muat" },
      ],
    },
  },
  {
    slug: "courier",
    no: "05",
    name: "Pickup & Delivery Courier",
    ai: "AI Courier Assistant",
    desc: "Verifikasi paket, penerima, dan bukti serah terima.",
    cards: [
      { title: "Verify This Parcel", body: "Check the parcel before handing it over" },
      { title: "Verify the Receiver", body: "Confirm you are meeting the right person" },
    ],
    features: [
      {
        slug: "ai-proof-of-delivery",
        name: "AI Proof of Delivery",
        scene: "handover",
        tone: "ok",
        say: "Paket dan alamat sudah cocok. Ambil foto sebagai bukti serah terima.",
        facts: [["Resi", "MX-240817"], ["Penerima", "Rina Kartika"], ["Alamat", "Jl. Kemang Raya No. 21"], ["Batas antar", "12.00 WIB"]],
        action: { label: "Ambil foto", done: "Bukti serah terima tersimpan" },
      },
    ],
    flows: [
      { label: "Verifikasi Paket", photo: "parcel-240817", match: /(verifikasi paket|paket ini|resi)/, q: "Verifikasi paket ini.", a: "Paket benar. Resi MX-240817, layanan Same Day.\n• Penerima: Rina Kartika\n• Alamat: Jl. Kemang Raya No. 21\n• Batas antar 12.00 WIB\n\nSegel utuh, siap diserahkan." },
      { label: "Verifikasi Penerima", photo: "handover", match: /(penerima|orang|nama)/, q: "Apakah ini penerima yang benar?", a: "Penerima terdaftar: Rina Kartika. Minta penerima menyebutkan 4 digit terakhir nomor teleponnya: 4471.\n\nKalau diwakilkan, catat nama dan hubungannya dengan penerima." },
      { label: "Bukti Serah Terima", photo: "doorstep", match: /(bukti|serah|terima)/, q: "Catat bukti serah terima.", a: "Bukti serah terima MX-240817 tersimpan:\n• Foto paket dan lokasi\n• Diterima oleh: Rina Kartika\n• Pukul 10.42 WIB\n\nStatus paket berubah menjadi Terkirim." },
      { label: "Jadwal Pickup", photo: "street", match: /(pickup|jemput|ambil)/, q: "Pickup berikutnya di mana?", a: "Pickup berikutnya: Toko Harapan, Jl. Antasari, 5 paket, pukul 13.00 sampai 14.00 WIB.\n\nJaraknya 3,4 km dari posisi kamu." },
    ],
  },
  {
    slug: "warehouse-supervisor",
    no: "06",
    name: "Warehouse Supervisor",
    ai: "AI Operations Inspection",
    desc: "Inspeksi proses dan laporan operasional.",
    cards: [
      { title: "Inspect This Area", body: "Check the process in front of you" },
      { title: "Daily Report", body: "Get a summary of today's operations" },
    ],
    features: [
      {
        slug: "ai-process-inspection",
        name: "AI Process Inspection",
        scene: "inspect",
        tone: "warn",
        say: "Ada 2 temuan di area ini. Paket menumpuk di Jalur D dan jalur evakuasi terhalang troli.",
        facts: [["Area", "Area Sortir 1"], ["Antrean Jalur D", "38 paket"], ["Jalur evakuasi", "Terhalang 1 troli"], ["Tingkat", "Perlu tindakan"]],
        action: { label: "Kirim tugas ke tim", done: "Tugas terkirim ke tim sortir" },
      },
    ],
    flows: [
      { label: "Inspeksi Area", photo: "hub", match: /(inspeksi|area|periksa)/, q: "Inspeksi area ini.", a: "Area Sortir 1, ada 2 temuan:\n• Paket menumpuk di Jalur D, 38 paket menunggu\n• Jalur evakuasi terhalang 1 troli\n\nMau saya kirim tugas ke tim sortir?" },
      { label: "Laporan Operasional", photo: "hub", match: /(laporan|ringkasan|hari ini)/, q: "Buat laporan operasional hari ini.", a: "Laporan sampai pukul 10.30 WIB:\n• Paket masuk: 1.284\n• Tersortir: 1.102 (86%)\n• Ditahan QC: 17\n• Truk berangkat tepat waktu: 5 dari 6\n\nLaporan lengkap sudah tersimpan di dashboard." },
      { label: "Hambatan Proses", photo: "conveyor", match: /(hambat|lambat|masalah)/, q: "Proses mana yang paling lambat?", a: "Sortir Jalur D. Rata-rata 52 detik per paket, targetnya 30 detik. Penyebabnya 1 petugas sedang istirahat.\n\nSaran: pindahkan 1 petugas dari Jalur A selama 30 menit." },
      { label: "Kinerja Tim", photo: "team", match: /(kinerja|tim|staf|petugas)/, q: "Bagaimana kinerja tim pagi ini?", a: "18 petugas hadir dari 19.\n• Sortir: 86% dari target\n• Picking: 97% dari target\n• QC: 101% dari target\n\nTim sortir perlu bantuan sebelum pukul 13.30 WIB." },
    ],
    board: {
      eyebrow: "Inspeksi Operasional",
      place: "Hub Jakarta Selatan",
      sub: "Shift pagi, 18 petugas hadir",
      total: "Titik Inspeksi",
      statuses: [
        { id: "tindak", label: "Perlu Tindakan", tone: "bad" },
        { id: "pantau", label: "Dipantau", tone: "warn" },
        { id: "aman", label: "Sesuai Target", tone: "ok" },
      ],
      tasks: [
        { id: "v1", title: "Sortir Jalur D", meta: "Area Sortir 1 · 52 detik per paket", note: "38 paket menumpuk", status: "tindak" },
        { id: "v2", title: "Jalur evakuasi", meta: "Area Sortir 1 · Keselamatan", note: "Terhalang 1 troli", status: "tindak" },
        { id: "v3", title: "Dok 3", meta: "Outbound · Manifest MF-1127", note: "2 paket belum dimuat", status: "pantau" },
        { id: "v4", title: "Picking Zona B", meta: "Gudang · 97% dari target", note: "Berjalan normal", status: "aman" },
        { id: "v5", title: "Meja QC", meta: "QC · 101% dari target", note: "17 paket ditahan", status: "aman" },
      ],
    },
  },
];

const BYD_ROLES: Role[] = [
  {
    slug: "production-operator",
    no: "01",
    name: "Production Operator",
    ai: "AI Factory Assistant",
    desc: "Panduan SOP dan instruksi kerja di lini produksi.",
    cards: [
      { title: "Guide Me Step by Step", body: "Follow the SOP of the machine in front of you" },
      { title: "Today's Work Order", body: "See your production target for this shift" },
    ],
    features: [
      {
        slug: "ai-sop-guidance",
        name: "AI SOP Guidance",
        scene: "sop",
        tone: "acc",
        say: "Kamu di langkah 3 dari 7. Kunci die DF-221 dulu, baru tekan Ready.",
        facts: [["Mesin", "Press Line 2500T (ST-01)"], ["Perintah kerja", "WO-2271"], ["Langkah", "3 dari 7"], ["Suhu oli", "45°C, sesuai"]],
        action: { label: "Tandai langkah 3 selesai", done: "Langkah 3 tercatat selesai" },
      },
    ],
    flows: [
      { label: "Panduan SOP", photo: "byd-press", match: /(sop|panduan|langkah|cara)/, q: "Pandu saya menjalankan mesin ini.", a: "Press Line 2500T (ST-01), Stamping Shop Line 1. Kamu di langkah 3 dari 7:\n• Langkah 1: power utama menyala, pemanasan 2 menit, selesai\n• Langkah 2: oli hidrolik 45°C, selesai\n• Langkah 3: kunci die DF-221, lalu tekan Ready\n\nLangkah berikutnya saya tampilkan di lensa setelah kamu konfirmasi." },
      { label: "Instruksi Kerja", photo: "byd-line", match: /(instruksi|perintah kerja|target|shift)/, q: "Apa perintah kerja saya hari ini?", a: "Shift pagi, Line 1:\n• WO-2271: 420 part side member, 118 selesai\n• WO-2274: 260 part floor panel, belum mulai\n• Target shift: 680 part\n\nSisa waktu 4 jam 20 menit, kecepatan kamu 92% dari target." },
      { label: "Ganti Die", photo: "byd-hydraulic", match: /(die|ganti|cetakan|setting)/, q: "Bagaimana cara ganti die di mesin ini?", a: "Ganti die DF-221 ke DF-240:\n1. Hentikan stroke, pasang lockout tagout.\n2. Turunkan tekanan hidrolik ke 0 bar.\n3. Tarik die dengan Die Change Cart (ST-05).\n4. Pasang DF-240, kencangkan 8 klem, torsi 180 Nm.\n\nEstimasi 25 menit. Mau saya catat sebagai downtime terencana?" },
      { label: "Lapor Masalah", photo: "byd-robot", match: /(lapor|masalah|berhenti|error)/, q: "Mesin berhenti, laporkan masalahnya.", a: "Saya catat ST-01 berhenti pukul 09.18 WIB, alarm E-204 (sensor part tidak terbaca).\n• Laporan terkirim ke Maintenance Technician\n• Estimasi respons 10 menit\n\nSambil menunggu, WO-2274 bisa jalan di Press Line 1600T (ST-02)." },
    ],
    board: {
      eyebrow: "Instruksi Kerja",
      place: "Stamping Shop Line 1",
      sub: "BYD Subang Plant, shift pagi",
      total: "Perintah Kerja",
      statuses: [
        { id: "jalan", label: "Dikerjakan", tone: "acc" },
        { id: "antre", label: "Belum Mulai", tone: "warn" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "p1", title: "WO-2271 Side Member", meta: "ST-01 · 420 part · torsi 180 Nm", note: "118 part selesai, langkah 3 dari 7", status: "jalan" },
        { id: "p2", title: "WO-2274 Floor Panel", meta: "ST-02 · 260 part", note: "Menunggu ganti die DF-240", status: "antre" },
        { id: "p3", title: "WO-2279 Roof Panel", meta: "ST-03 · 140 part", note: "Blanking Machine masih idle", status: "antre" },
        { id: "p4", title: "WO-2268 Door Inner", meta: "ST-01 · 180 part", note: "Selesai 08.40 WIB", status: "selesai" },
        { id: "p5", title: "Cek awal shift", meta: "Line 1 · 6 titik periksa", note: "Semua sesuai checklist", status: "selesai" },
      ],
    },
  },
  {
    slug: "qc-inspector",
    no: "02",
    name: "QC Staff",
    ai: "AI Quality Inspector",
    desc: "Inspeksi visual dan dokumentasi defect.",
    cards: [
      { title: "Inspect This Part", body: "Check the part in front of you for defects" },
      { title: "Log This Defect", body: "Record the defect with a photo" },
    ],
    features: [
      {
        slug: "ai-defect-detection",
        name: "AI Defect Detection",
        scene: "defect",
        tone: "bad",
        say: "Ada retak las 4 mm di sambungan kanan. Standarnya maksimal 2 mm, tandai NG.",
        facts: [["Part", "Door Panel RH"], ["Batch", "BP-2411"], ["Temuan", "Retak las 4 mm"], ["Standar", "Maks 2 mm"]],
        action: { label: "Catat defect dan foto", done: "Defect tercatat di laporan QC" },
      },
    ],
    flows: [
      { label: "Inspeksi Visual", photo: "byd-welding", match: /(inspeksi|periksa|part ini|visual)/, q: "Periksa part ini.", a: "Door Panel RH, batch BP-2411. Saya menemukan 1 defect:\n• Retak las 4 mm di sambungan kanan, standar maks 2 mm\n• Dimensi dan permukaan lain sesuai\n\nRekomendasi: NG, kirim ke rework las." },
      { label: "Dokumentasi Defect", photo: "byd-robot", match: /(dokumentasi|catat|foto|defect)/, q: "Catat defect ini.", a: "Defect tercatat:\n• Part: Door Panel RH (BP-2411)\n• Jenis: retak las, 4 mm\n• Mesin: Robot Spot Welding #2 (WD-02)\n• Foto dan titik defect tersimpan\n\nLaporan masuk ke dashboard QC dan Welding Shop." },
      { label: "Tren Defect", photo: "byd-line", match: /(tren|paling sering|statistik|rekap)/, q: "Defect apa yang paling sering hari ini?", a: "Dari 318 part yang diperiksa pagi ini:\n• Retak las: 7 part, semuanya dari WD-02\n• Baret permukaan: 4 part\n• Dimensi di luar toleransi: 2 part\n\nTingkat NG 4,1%, batasnya 2%. WD-02 perlu dicek teknisi." },
      { label: "Standar Mutu", photo: "byd-press", match: /(standar|toleransi|spesifikasi|acuan)/, q: "Apa standar mutu untuk part ini?", a: "Door Panel RH, dokumen QS-114 rev 3:\n• Panjang las minimal 25 mm per titik\n• Retak permukaan maksimal 2 mm\n• Celah sambungan maksimal 0,8 mm\n• Ketebalan cat 18 sampai 24 mikron\n\nBagian yang relevan saya tampilkan di lensa." },
    ],
    board: {
      eyebrow: "Inspeksi Kualitas",
      place: "Quality Gate, Assembly Shop",
      sub: "BYD Subang Plant, 318 part diperiksa",
      total: "Part Diperiksa",
      statuses: [
        { id: "ng", label: "NG", tone: "bad" },
        { id: "rework", label: "Rework", tone: "warn" },
        { id: "lolos", label: "Lolos", tone: "ok" },
      ],
      tasks: [
        { id: "q1", title: "Door Panel RH · BP-2411", meta: "WD-02 · Retak las 4 mm", note: "Standar maksimal 2 mm", status: "ng" },
        { id: "q2", title: "Floor Panel · BP-2406", meta: "ST-02 · Dimensi -1,2 mm", note: "Menunggu keputusan engineering", status: "ng" },
        { id: "q3", title: "Side Member LH · BP-2408", meta: "ST-01 · Baret permukaan", note: "Bisa dipoles di rework", status: "rework" },
        { id: "q4", title: "Roof Panel · BP-2403", meta: "PT-02 · Cat 21 mikron", note: "Sesuai standar QS-114", status: "lolos" },
        { id: "q5", title: "Battery Tray · BP-2399", meta: "AS-01 · Torsi baut 100%", note: "Lolos End-of-Line Tester", status: "lolos" },
      ],
    },
  },
  {
    slug: "maintenance-technician",
    no: "03",
    name: "Maintenance Technician",
    ai: "AI Maintenance Copilot",
    desc: "Troubleshooting dan perawatan mesin.",
    cards: [
      { title: "Diagnose This Machine", body: "Find out why this machine stopped" },
      { title: "Repair Step by Step", body: "Get guided through the repair" },
    ],
    features: [
      {
        slug: "ai-machine-troubleshooting",
        name: "AI Machine Troubleshooting",
        scene: "repair",
        tone: "warn",
        say: "Tekanan hidrolik turun ke 142 bar. Seal silinder utama bocor, siapkan seal kit SK-800.",
        facts: [["Mesin", "Hydraulic Press 800T (ST-04)"], ["Tekanan", "142 bar, normal 160"], ["Dugaan", "Seal silinder utama"], ["Estimasi", "90 menit"]],
        action: { label: "Mulai perbaikan", done: "Perbaikan ST-04 tercatat dimulai" },
      },
    ],
    flows: [
      { label: "Diagnosa Mesin", photo: "byd-hydraulic", match: /(diagnosa|kenapa|masalah|rusak)/, q: "Kenapa mesin ini bermasalah?", a: "Hydraulic Press 800T (ST-04):\n• Tekanan turun ke 142 bar, normal 160 bar\n• Oli di tangki berkurang 3 liter sejak kemarin\n• Ada rembesan di silinder utama\n\nDugaan terkuat: seal silinder utama aus. Ganti dengan seal kit SK-800, estimasi 90 menit." },
      { label: "Langkah Perbaikan", photo: "byd-press", match: /(langkah|perbaikan|ganti seal|cara)/, q: "Pandu langkah perbaikannya.", a: "Ganti seal silinder ST-04:\n1. Lockout tagout, pastikan tekanan 0 bar.\n2. Turunkan ram, ganjal dengan safety block.\n3. Buka 12 baut flange, torsi lepas 210 Nm.\n4. Ganti seal kit SK-800, lumasi dengan oli ISO VG 46.\n5. Isi oli 3 liter, jalankan 5 stroke tanpa beban.\n\nGambar tiap langkah saya tampilkan di lensa." },
      { label: "Riwayat Servis", photo: "byd-robot", match: /(riwayat|servis|terakhir|history)/, q: "Kapan mesin ini terakhir diservis?", a: "ST-04 terakhir diservis 14 November 2026: ganti filter oli dan kalibrasi pressure sensor.\n• Seal silinder terakhir diganti Februari 2026, 10 bulan lalu\n• Umur pakai seal rata-rata 12 bulan\n\nMasih wajar, tapi saya catat untuk analisa umur pakai." },
      { label: "Jadwal Perawatan", photo: "byd-line", match: /(jadwal|minggu ini|preventive|berikutnya)/, q: "Apa jadwal perawatan minggu ini?", a: "Ada 3 mesin minggu ini:\n• Hydraulic Press 800T (ST-04): hari ini, ganti seal\n• Laser Welding Cell (WD-03): hari ini, pembersihan lensa\n• Wheel Alignment (AS-03): Kamis, kalibrasi sensor\n\nSuku cadang untuk ketiganya sudah ada di gudang teknik." },
    ],
    board: {
      eyebrow: "Perintah Perawatan",
      place: "Stamping & Welding Shop",
      sub: "BYD Subang Plant, shift pagi",
      total: "Perintah Kerja",
      statuses: [
        { id: "segera", label: "Perlu Segera", tone: "bad" },
        { id: "jadwal", label: "Terjadwal", tone: "warn" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "m1", title: "Hydraulic Press 800T", meta: "ST-04 · Tekanan 142 bar", note: "Seal silinder utama bocor", status: "segera" },
        { id: "m2", title: "Laser Welding Cell", meta: "WD-03 · Daya laser turun 8%", note: "Pembersihan lensa hari ini", status: "jadwal" },
        { id: "m3", title: "Robot Spot Welding #2", meta: "WD-02 · Motor 57°C", note: "Cek gripper, ada keluhan dari QC", status: "jadwal" },
        { id: "m4", title: "Wheel Alignment", meta: "AS-03 · Kalibrasi sensor", note: "Dijadwalkan Kamis", status: "jadwal" },
        { id: "m5", title: "Press Line 2500T", meta: "ST-01 · Ganti filter oli", note: "Selesai 07.50 WIB", status: "selesai" },
      ],
    },
  },
  {
    slug: "hse-officer",
    no: "04",
    name: "HSE Officer",
    ai: "AI Safety Inspector",
    desc: "Pemeriksaan keselamatan area kerja.",
    cards: [
      { title: "Inspect This Area", body: "Check this work area for safety findings" },
      { title: "Check PPE Usage", body: "See who is missing protective equipment" },
    ],
    features: [
      {
        slug: "ai-safety-inspection",
        name: "AI Safety Inspection",
        scene: "safety",
        tone: "warn",
        say: "Ada 2 temuan di area ini: tumpahan oli di jalur jalan dan APAR tertutup palet.",
        facts: [["Area", "Stamping Shop"], ["Temuan", "2 titik"], ["Tingkat risiko", "Sedang"], ["Batas tindak", "Hari ini"]],
        action: { label: "Kirim temuan ke tim area", done: "Temuan terkirim ke tim Stamping Shop" },
      },
    ],
    flows: [
      { label: "Inspeksi Area", photo: "byd-line", match: /(inspeksi|area|periksa|keliling)/, q: "Inspeksi keselamatan area ini.", a: "Stamping Shop, 2 temuan:\n• Tumpahan oli sepanjang 1,5 m di jalur jalan dekat ST-04\n• APAR nomor 12 tertutup palet part\n\nSisanya sesuai: jalur evakuasi bersih, pagar pengaman mesin terpasang, lampu darurat menyala." },
      { label: "Cek APD", photo: "team", match: /(apd|ppe|helm|pelindung)/, q: "Cek pemakaian APD di area ini.", a: "9 pekerja terlihat di area:\n• Helm dan sepatu safety: 9 dari 9\n• Kacamata pelindung: 7 dari 9, 2 orang di dekat ST-02 belum pakai\n• Sarung tangan tahan panas di area las: lengkap\n\nMau saya kirim pengingat ke leader Line 2?" },
      { label: "Potensi Bahaya", photo: "byd-hydraulic", match: /(bahaya|risiko|hazard|aman)/, q: "Apa potensi bahaya di mesin ini?", a: "Hydraulic Press 800T (ST-04) sedang dibuka untuk perbaikan:\n• Masih ada tekanan sisa di akumulator, wajib lockout tagout\n• Oli panas 55°C saat dikuras\n• Ram harus diganjal safety block sebelum masuk kolong\n\nTag sudah terpasang, tapi safety block belum terlihat." },
      { label: "Laporan K3", photo: "byd-oven", match: /(laporan|rekap|insiden|kecelakaan)/, q: "Buat rekap laporan K3 hari ini.", a: "Rekap sampai 10.30 WIB:\n• Titik periksa: 24, sesuai 20\n• Temuan terbuka: 4, dua di antaranya perlu tindakan hari ini\n• Nyaris celaka: 1, terpeleset dekat ST-04\n• Hari tanpa kecelakaan kerja: 128\n\nLaporan lengkap tersimpan di dashboard HSE." },
    ],
    board: {
      eyebrow: "Inspeksi K3",
      place: "BYD Subang Plant",
      sub: "Shift pagi, 24 titik periksa",
      total: "Titik Periksa",
      statuses: [
        { id: "tindak", label: "Perlu Tindakan", tone: "bad" },
        { id: "pantau", label: "Dipantau", tone: "warn" },
        { id: "sesuai", label: "Sesuai", tone: "ok" },
      ],
      tasks: [
        { id: "h1", title: "Tumpahan oli", meta: "Stamping Shop · Jalur jalan ST-04", note: "Panjang 1,5 m, risiko terpeleset", status: "tindak" },
        { id: "h2", title: "APAR nomor 12", meta: "Stamping Shop · Dinding timur", note: "Tertutup palet part", status: "tindak" },
        { id: "h3", title: "Kacamata pelindung", meta: "Line 2 · 2 dari 9 pekerja", note: "Belum dipakai saat mesin jalan", status: "pantau" },
        { id: "h4", title: "Safety block ST-04", meta: "Stamping Shop · Perbaikan seal", note: "Belum terlihat terpasang", status: "pantau" },
        { id: "h5", title: "Jalur evakuasi", meta: "Welding Shop · 3 pintu", note: "Bersih dan tidak terhalang", status: "sesuai" },
        { id: "h6", title: "Lampu darurat", meta: "Paint Shop · 8 titik", note: "Semua menyala", status: "sesuai" },
      ],
    },
  },
];

const GUDANG_ROLES: Role[] = [
  {
    slug: "warehouse-staff",
    no: "01",
    name: "Warehouse Staff",
    ai: "AI Storage Locator",
    desc: "Mencari lokasi penyimpanan bahan baku dan barang.",
    cards: [
      { title: "Find This Item", body: "See which rack this item is stored on" },
      { title: "Where to Store It", body: "Find an empty spot for incoming goods" },
    ],
    features: [
      {
        slug: "ai-storage-locator",
        name: "AI Storage Locator",
        scene: "locate",
        tone: "acc",
        say: "Espresso House Blend ada di Rak A3, baris 2 dari bawah. Rutenya saya tampilkan di lensa.",
        facts: [["Barang", "Espresso House Blend (KP-003)"], ["Lokasi", "Rak A3, baris 2"], ["Stok", "96 kg"], ["Jarak", "18 m dari kamu"]],
        action: { label: "Tandai barang diambil", done: "Pengambilan tercatat di sistem" },
      },
    ],
    flows: [
      { label: "Cari Lokasi Barang", photo: "stock-rack", match: /(lokasi|rak|di mana|dimana|cari)/, q: "Di mana barang ini disimpan?", a: "Espresso House Blend (KP-003) ada di Rak A3, Gudang Cikarang, baris 2 dari bawah.\n• Stok 96 kg\n• Jarak 18 m dari posisi kamu\n\nRute ke rak sudah saya tampilkan di lensa." },
      { label: "Simpan Barang Baru", photo: "rack-aisle", match: /(simpan|taruh|datang|masuk)/, q: "Barang datang, simpan di mana?", a: "Kiriman 120 kg Robusta Temanggung (KP-002):\n• Rak A2 masih muat 60 kg\n• Sisanya ke Rak A4 yang kosong\n• Pakai aturan FIFO, taruh di belakang stok lama\n\nMau saya catat lokasi penyimpanannya?" },
      { label: "Ambil Pesanan", photo: "warehouse-aisle", match: /(ambil|pesanan|picking|outlet)/, q: "Apa yang harus saya ambil sekarang?", a: "Permintaan Outlet Kemang (RQ-318), 5 barang:\n• Arabika Gayo 10 kg, Rak A1\n• Gula Aren Cair 8 liter, Rak C1\n• Cup 16 oz 500 pcs, Rak D1\n• Tutup Cup 500 pcs, Rak D1\n• Sedotan 500 pcs, Rak D2\n\nUrutan paling dekat: D1, D2, C1, lalu A1." },
      { label: "Rak Kosong", photo: "rack-full", match: /(kosong|penuh|kapasitas|tempat)/, q: "Rak mana yang masih kosong?", a: "Di Gudang Cikarang:\n• Rak A4: kosong, muat 200 kg\n• Rak B2: terisi 30%\n• Chiller 2: kosong, untuk barang dingin\n\nRak D1 dan D2 sudah 90% penuh, sebaiknya jangan ditambah." },
    ],
    board: {
      eyebrow: "Permintaan Pengambilan",
      place: "Gudang Cikarang",
      sub: "Janji Jiwa, Kawasan Jababeka, shift pagi",
      total: "Permintaan",
      statuses: [
        { id: "antre", label: "Belum Diambil", tone: "acc" },
        { id: "proses", label: "Sedang Diambil", tone: "warn" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "w1", title: "RQ-318 Outlet Kemang", meta: "5 barang · Rak A1, C1, D1, D2", note: "Dijemput kurir pukul 11.00 WIB", status: "proses" },
        { id: "w2", title: "RQ-319 Outlet Tebet", meta: "3 barang · Rak A3, C2", note: "Sirup Karamel tinggal 9 botol", status: "antre" },
        { id: "w3", title: "RQ-320 Outlet Bintaro", meta: "4 barang · Chiller 1, Rak D1", note: "Perlu kotak pendingin", status: "antre" },
        { id: "w4", title: "Penerimaan PO-2208", meta: "24 karton Susu UHT", note: "Menunggu hasil cek mutu", status: "proses" },
        { id: "w5", title: "RQ-315 Outlet Kuningan", meta: "6 barang · Rak A1, B1, D2", note: "Selesai 08.20 WIB", status: "selesai" },
      ],
    },
  },
  {
    slug: "inventory-staff",
    no: "02",
    name: "Inventory Staff",
    ai: "AI Stock Counter",
    desc: "Cek jumlah stok fisik dan cocokkan dengan sistem.",
    cards: [
      { title: "Count This Rack", body: "Count the items in front of you" },
      { title: "Match With the System", body: "Compare your count with the record" },
    ],
    features: [
      {
        slug: "ai-stock-count",
        name: "AI Stock Count",
        scene: "count",
        tone: "warn",
        say: "Hitungan fisik 46 botol, sistem mencatat 48. Ada selisih 2 botol di Rak C2.",
        facts: [["Barang", "Sirup Hazelnut (PM-002)"], ["Hitungan fisik", "46 botol"], ["Catatan sistem", "48 botol"], ["Selisih", "Kurang 2 botol"]],
        action: { label: "Catat selisih stok", done: "Selisih tercatat untuk dicek ulang" },
      },
    ],
    flows: [
      { label: "Hitung Stok Fisik", photo: "syrup", match: /(hitung|fisik|opname|berapa)/, q: "Hitung stok di rak ini.", a: "Rak C2, Sirup Hazelnut (PM-002):\n• Hitungan fisik: 46 botol\n• Catatan sistem: 48 botol\n• Selisih: kurang 2 botol\n\nSelisih terakhir di rak ini 3 minggu lalu. Mau saya catat untuk dicek ulang?" },
      { label: "Cocokkan dengan Sistem", photo: "stock-check", match: /(cocok|sistem|selisih|akurasi)/, q: "Cocokkan hasil hitungan dengan sistem.", a: "Opname pagi ini, 12 SKU:\n• Cocok: 9 SKU\n• Kurang: Sirup Hazelnut 2 botol, Susu Oat 4 liter\n• Lebih: Sedotan 200 pcs\n\nAkurasi 91%, targetnya 98%. Laporan saya kirim ke Stock Controller." },
      { label: "Barang Mendekati Kedaluwarsa", photo: "oat-milk", match: /(kedaluwarsa|kadaluarsa|expired|tanggal)/, q: "Ada barang yang mendekati kedaluwarsa?", a: "3 barang perlu diperhatikan:\n• Susu Oat (SS-002): 36 liter, kedaluwarsa 8 Januari 2027\n• Gula Aren Cair (PM-001): 12 liter dari batch Oktober\n• Krimer Kental Manis (SS-003): stok habis, tidak ada yang perlu dicek\n\nSaran: keluarkan Susu Oat lebih dulu ke outlet yang paling ramai." },
      { label: "Riwayat Opname", photo: "warehouse", match: /(riwayat|terakhir|jadwal|history)/, q: "Kapan opname terakhir di gudang ini?", a: "Opname penuh terakhir 30 November 2026, akurasi 94%.\n• Kategori kopi dan susu dihitung setiap hari\n• Kategori kemasan terakhir dihitung 12 hari lalu\n\nOpname penuh berikutnya dijadwalkan 31 Desember 2026." },
    ],
    board: {
      eyebrow: "Stok Opname",
      place: "Gudang Cikarang",
      sub: "12 SKU dihitung pagi ini, akurasi 91%",
      total: "SKU Dihitung",
      statuses: [
        { id: "selisih", label: "Selisih", tone: "bad" },
        { id: "ulang", label: "Hitung Ulang", tone: "warn" },
        { id: "cocok", label: "Cocok", tone: "ok" },
      ],
      tasks: [
        { id: "i1", title: "Sirup Hazelnut · PM-002", meta: "Rak C2 · Fisik 46, sistem 48", note: "Kurang 2 botol", status: "selisih" },
        { id: "i2", title: "Susu Oat · SS-002", meta: "Chiller 1 · Fisik 36, sistem 40", note: "Kurang 4 liter", status: "selisih" },
        { id: "i3", title: "Sedotan · KM-003", meta: "Rak D2 · Fisik 6.700, sistem 6.500", note: "Lebih 200 pcs, hitung ulang", status: "ulang" },
        { id: "i4", title: "Arabika Gayo · KP-001", meta: "Rak A1 · 128 kg", note: "Cocok dengan sistem", status: "cocok" },
        { id: "i5", title: "Cup 16 oz · KM-001", meta: "Rak D1 · 4.200 pcs", note: "Cocok dengan sistem", status: "cocok" },
        { id: "i6", title: "Gula Aren Cair · PM-001", meta: "Rak C1 · 85 liter", note: "Cocok, batch Oktober dipisah", status: "cocok" },
      ],
    },
  },
  {
    slug: "warehouse-checker",
    no: "03",
    name: "Warehouse Checker",
    ai: "AI Outbound Checker",
    desc: "Verifikasi jumlah dan jenis barang sebelum dikirim.",
    cards: [
      { title: "Check This Shipment", body: "Verify the goods against the delivery note" },
      { title: "Count the Cartons", body: "Make sure the quantity matches" },
    ],
    features: [
      {
        slug: "ai-outbound-check",
        name: "AI Outbound Check",
        scene: "verify",
        tone: "bad",
        say: "Satu kardus tidak ada di surat jalan: Sirup Karamel 6 botol. Pisahkan dulu.",
        facts: [["Surat jalan", "SJ-1182"], ["Tujuan", "Outlet Kemang"], ["Kardus cocok", "7 dari 8"], ["Temuan", "Sirup Karamel 6 botol"]],
        action: { label: "Pisahkan kardus ini", done: "Kardus tercatat ditahan" },
      },
    ],
    flows: [
      { label: "Verifikasi Kiriman", photo: "stock-check", match: /(verifikasi|surat jalan|kiriman|cek)/, q: "Cek kiriman ini sebelum dikirim.", a: "Surat jalan SJ-1182, tujuan Outlet Kemang:\n• 7 dari 8 kardus cocok jumlah dan jenisnya\n• 1 kardus berisi Sirup Karamel 6 botol tidak ada di daftar\n\nSaran: pisahkan kardus itu dan konfirmasi ke admin gudang." },
      { label: "Hitung Jumlah", photo: "rack-full", match: /(jumlah|hitung|berapa|isi)/, q: "Berapa jumlah barang di kiriman ini?", a: "Isi kiriman SJ-1182:\n• Arabika Gayo: 10 kg, sesuai\n• Gula Aren Cair: 8 liter, sesuai\n• Cup 16 oz: 500 pcs, sesuai\n• Tutup Cup: 450 pcs, kurang 50 pcs\n\nKekurangan Tutup Cup bisa diambil dari Rak D1 sekarang." },
      { label: "Kondisi Kemasan", photo: "damaged", match: /(kemasan|kondisi|rusak|penyok)/, q: "Bagaimana kondisi kemasannya?", a: "Dari 8 kardus:\n• 7 kardus mulus dan tersegel\n• 1 kardus basah di bagian bawah, kemungkinan kena tumpahan\n\nSaran: ganti kardus yang basah sebelum dimuat ke kendaraan." },
      { label: "Jadwal Kirim", photo: "truck", match: /(jadwal|truk|berangkat|antar)/, q: "Kapan kiriman ini berangkat?", a: "Kiriman hari ini:\n• SJ-1182 Outlet Kemang: berangkat 11.00 WIB\n• SJ-1183 Outlet Tebet: 11.00 WIB, satu kendaraan\n• SJ-1184 Outlet Bintaro: 14.30 WIB, perlu kotak pendingin\n\nSisa waktu 40 menit sebelum kendaraan pertama berangkat." },
    ],
    board: {
      eyebrow: "Pemeriksaan Kiriman",
      place: "Dok Muat, Gudang Cikarang",
      sub: "6 surat jalan hari ini",
      total: "Surat Jalan",
      statuses: [
        { id: "tahan", label: "Ditahan", tone: "bad" },
        { id: "periksa", label: "Belum Diperiksa", tone: "warn" },
        { id: "siap", label: "Siap Kirim", tone: "ok" },
      ],
      tasks: [
        { id: "c1", title: "SJ-1182 Outlet Kemang", meta: "8 kardus · Berangkat 11.00 WIB", note: "1 kardus di luar daftar", status: "tahan" },
        { id: "c2", title: "SJ-1183 Outlet Tebet", meta: "5 kardus · Berangkat 11.00 WIB", note: "Tutup Cup kurang 50 pcs", status: "tahan" },
        { id: "c3", title: "SJ-1184 Outlet Bintaro", meta: "6 kardus · Berangkat 14.30 WIB", note: "Menunggu kotak pendingin", status: "periksa" },
        { id: "c4", title: "SJ-1185 Outlet Pondok Indah", meta: "4 kardus · Berangkat 14.30 WIB", note: "Belum dibawa ke dok", status: "periksa" },
        { id: "c5", title: "SJ-1180 Outlet Kuningan", meta: "7 kardus · Berangkat 08.30 WIB", note: "Diperiksa dan sudah dimuat", status: "siap" },
        { id: "c6", title: "SJ-1181 Outlet Senayan", meta: "3 kardus · Berangkat 08.30 WIB", note: "Diperiksa dan sudah dimuat", status: "siap" },
      ],
    },
  },
  {
    slug: "stock-controller",
    no: "04",
    name: "Stock Controller",
    ai: "AI Stock Monitor",
    desc: "Pantau stok minimum, stok berlebih, dan kebutuhan pengadaan.",
    cards: [
      { title: "What's Running Low", body: "See which items are below minimum" },
      { title: "Plan the Purchase", body: "Draft this week's procurement list" },
    ],
    features: [
      {
        slug: "ai-stock-monitor",
        name: "AI Stock Monitor",
        scene: "restock",
        tone: "warn",
        say: "Sirup Karamel tinggal 9 botol, di bawah minimal 20. Cukup untuk 3 hari lagi.",
        facts: [["Barang", "Sirup Karamel (PM-003)"], ["Stok", "9 botol"], ["Stok minimal", "20 botol"], ["Perkiraan habis", "3 hari"]],
        action: { label: "Buat permintaan pembelian", done: "Permintaan pembelian PR-0471 dibuat" },
      },
    ],
    flows: [
      { label: "Stok Menipis", photo: "syrup", match: /(menipis|minimum|minimal|habis)/, q: "Barang apa yang stoknya menipis?", a: "4 barang di bawah stok minimal:\n• Krimer Kental Manis (SS-003): habis, minimal 48 kaleng\n• Sirup Karamel (PM-003): 9 dari 20 botol\n• Susu Oat (SS-002): 36 dari 60 liter\n• Robusta Temanggung (KP-002): 42 dari 80 kg\n\nTiga di antaranya dipakai setiap hari di 12 outlet." },
      { label: "Stok Berlebih", photo: "rack-full", match: /(berlebih|menumpuk|kelebihan|lambat)/, q: "Ada stok yang berlebih?", a: "2 barang jauh di atas kebutuhan:\n• Sedotan (KM-003): 6.500 pcs, cukup untuk 9 minggu\n• Cup 16 oz (KM-001): 4.200 pcs, cukup untuk 5 minggu\n\nSaran: tunda pembelian kemasan bulan ini dan pindahkan 2.000 sedotan ke Gudang Bekasi." },
      { label: "Usulan Pengadaan", photo: "stock-check", match: /(pengadaan|beli|pesan|purchase)/, q: "Buat usulan pengadaan minggu ini.", a: "Usulan pengadaan PR-0471:\n• Krimer Kental Manis: 96 kaleng\n• Sirup Karamel: 36 botol\n• Susu Oat: 120 liter\n• Robusta Temanggung: 100 kg\n\nPemasok biasa bisa kirim dalam 3 hari kerja. Mau saya kirim ke bagian pembelian?" },
      { label: "Stok Antar Gudang", photo: "warehouse", match: /(gudang lain|bekasi|tangerang|transfer)/, q: "Gudang lain masih punya stok ini?", a: "Sirup Karamel:\n• Cikarang: 9 botol\n• Bekasi: 26 botol\n• Tangerang: 22 botol\n\nBekasi bisa kirim 12 botol hari ini dan sampai besok pagi, lebih cepat daripada menunggu pembelian." },
    ],
    board: {
      eyebrow: "Pemantauan Stok",
      place: "3 Gudang Janji Jiwa",
      sub: "Cikarang, Bekasi, Tangerang · 12 SKU",
      total: "SKU Dipantau",
      statuses: [
        { id: "habis", label: "Habis", tone: "bad" },
        { id: "menipis", label: "Menipis", tone: "warn" },
        { id: "aman", label: "Aman", tone: "ok" },
      ],
      tasks: [
        { id: "s1", title: "Krimer Kental Manis · SS-003", meta: "Rak B1 · 0 dari 48 kaleng", note: "Habis sejak kemarin sore", status: "habis" },
        { id: "s2", title: "Sirup Karamel · PM-003", meta: "Rak C2 · 9 dari 20 botol", note: "Cukup untuk 3 hari", status: "menipis" },
        { id: "s3", title: "Susu Oat · SS-002", meta: "Chiller 1 · 36 dari 60 liter", note: "Cukup untuk 5 hari", status: "menipis" },
        { id: "s4", title: "Robusta Temanggung · KP-002", meta: "Rak A2 · 42 dari 80 kg", note: "Pengiriman pemasok 3 hari kerja", status: "menipis" },
        { id: "s5", title: "Sedotan · KM-003", meta: "Rak D2 · 6.500 pcs", note: "Berlebih, cukup untuk 9 minggu", status: "aman" },
        { id: "s6", title: "Arabika Gayo · KP-001", meta: "Rak A1 · 128 dari 80 kg", note: "Aman sampai 2 minggu ke depan", status: "aman" },
      ],
    },
  },
  {
    slug: "quality-control",
    no: "05",
    name: "Quality Control Staff",
    ai: "AI Material Inspector",
    desc: "Memeriksa kualitas bahan baku dan kondisi kemasan.",
    cards: [
      { title: "Inspect This Delivery", body: "Check the packaging of incoming goods" },
      { title: "Check Material Quality", body: "See if this raw material meets the standard" },
    ],
    features: [
      {
        slug: "ai-material-inspection",
        name: "AI Material Inspection",
        scene: "damage",
        tone: "bad",
        say: "Kardus ini penyok dan segelnya terbuka. Pisahkan, jangan masuk rak.",
        facts: [["Barang", "Susu UHT Full Cream (SS-001)"], ["Kiriman", "PO-2208, 24 karton"], ["Temuan", "1 karton penyok, segel terbuka"], ["Tindakan", "Pisahkan untuk retur"]],
        action: { label: "Catat temuan dan foto", done: "Temuan tercatat untuk retur" },
      },
    ],
    flows: [
      { label: "Periksa Kemasan", photo: "damaged", match: /(kemasan|kardus|penyok|rusak)/, q: "Periksa kondisi kemasan ini.", a: "Karton Susu UHT Full Cream (SS-001), kiriman PO-2208:\n• 1 dari 24 karton penyok di sudut dan segelnya terbuka\n• Isinya tidak bocor\n• 23 karton lain mulus\n\nSaran: pisahkan karton itu untuk retur ke pemasok." },
      { label: "Kualitas Bahan Baku", photo: "stock-check", match: /(kualitas|bahan|biji|mutu)/, q: "Periksa kualitas bahan baku ini.", a: "Biji Kopi Arabika Gayo (KP-001), pemasok Gayo Mandiri:\n• Kadar air 11,8%, standar 10 sampai 12%\n• Biji pecah 2,4%, standar maksimal 5%\n• Warna dan aroma sesuai\n\nHasil: lolos, boleh masuk Rak A1." },
      { label: "Tanggal Kedaluwarsa", photo: "oat-milk", match: /(kedaluwarsa|kadaluarsa|expired|tanggal)/, q: "Cek tanggal kedaluwarsa barang ini.", a: "Susu Oat (SS-002), 36 liter:\n• Batch OM-1124, kedaluwarsa 8 Januari 2027\n• Sisa 18 hari\n• Standar minimal saat diterima: 60 hari\n\nBatch ini sudah lama di rak, dahulukan keluar ke outlet." },
      { label: "Laporan Mutu", photo: "warehouse", match: /(laporan|rekap|retur|pemasok)/, q: "Buat laporan mutu hari ini.", a: "Rekap sampai 11.00 WIB:\n• Kiriman diperiksa: 4 PO, 96 karton\n• Lolos: 92 karton\n• Retur: 3 karton penyok dari PO-2208\n• Ditahan: 1 karton menunggu cek ulang\n\nPemasok dengan temuan terbanyak bulan ini: Mitra Dairy, 7 karton." },
    ],
    board: {
      eyebrow: "Pemeriksaan Mutu",
      place: "Area Terima, Gudang Cikarang",
      sub: "4 kiriman, 96 karton diperiksa",
      total: "Karton Diperiksa",
      statuses: [
        { id: "retur", label: "Retur", tone: "bad" },
        { id: "tahan", label: "Ditahan", tone: "warn" },
        { id: "lolos", label: "Lolos", tone: "ok" },
      ],
      tasks: [
        { id: "k1", title: "PO-2208 Susu UHT", meta: "Mitra Dairy · 24 karton", note: "3 karton penyok, segel terbuka", status: "retur" },
        { id: "k2", title: "PO-2210 Susu Oat", meta: "Mitra Dairy · 12 karton", note: "Sisa umur simpan 18 hari", status: "tahan" },
        { id: "k3", title: "PO-2205 Arabika Gayo", meta: "Gayo Mandiri · 20 karung", note: "Kadar air 11,8%, sesuai standar", status: "lolos" },
        { id: "k4", title: "PO-2206 Gula Aren Cair", meta: "Aren Nusantara · 18 jeriken", note: "Segel utuh, warna sesuai", status: "lolos" },
        { id: "k5", title: "PO-2207 Cup dan Tutup", meta: "Kemas Prima · 30 karton", note: "Ukuran dan cetakan sesuai", status: "lolos" },
      ],
    },
  },
];

const LAPANGAN_ROLES: Role[] = [
  {
    slug: "site-technician",
    no: "01",
    name: "Site Technician",
    ai: "AI Site Technician",
    desc: "Perbaikan dan troubleshooting perangkat di site.",
    cards: [
      { title: "What's Wrong Here", body: "Find out which device is down" },
      { title: "Repair Step by Step", body: "Get guided through the fix" },
    ],
    features: [
      {
        slug: "ai-device-troubleshooting",
        name: "AI Device Troubleshooting",
        scene: "cabinet",
        tone: "warn",
        say: "RRU sektor 2 tidak aktif. Konektor fiber di port 3 longgar, kencangkan dulu.",
        facts: [["Site", "BTS Mampang (JKS-0171)"], ["Perangkat", "RRU Huawei 3965, sektor 2"], ["Gejala", "Mati sejak 06.20 WIB"], ["Dugaan", "Konektor fiber port 3"]],
        action: { label: "Mulai perbaikan", done: "Perbaikan tercatat di tiket" },
      },
    ],
    flows: [
      { label: "Identifikasi Masalah", photo: "bts-cabinet", match: /(perangkat|kabinet|masalah|kenapa)/, q: "Perangkat apa yang bermasalah di sini?", a: "Kabinet BTS Mampang (JKS-0171):\n• Huawei BBU5900: normal\n• RRU sektor 2: tidak aktif sejak 06.20 WIB\n• Rectifier 48V normal, 4 baterai penuh\n\nAlarm yang muncul: RRU unavailable, kemungkinan di jalur fiber." },
      { label: "Langkah Perbaikan", photo: "bts-antenna", match: /(langkah|perbaikan|cara|betulkan)/, q: "Pandu langkah perbaikannya.", a: "Perbaikan RRU sektor 2:\n1. Matikan catu daya RRU dari breaker nomor 4.\n2. Buka konektor fiber port 3, bersihkan ujungnya.\n3. Pasang kembali sampai terkunci, lalu kencangkan.\n4. Nyalakan breaker, tunggu 3 menit sampai RRU naik.\n\nTiap langkah saya tampilkan di lensa." },
      { label: "Riwayat Gangguan", photo: "bts-site", match: /(riwayat|gangguan|sebelumnya|sering)/, q: "Site ini pernah bermasalah apa?", a: "BTS Mampang (JKS-0171), 6 bulan terakhir:\n• Grounding rusak, belum selesai sampai sekarang\n• RRU sektor 2 mati 2 kali, Agustus dan Oktober\n• Uptime 71%, paling rendah di Cluster Jakarta Selatan\n\nPolanya berulang, sebaiknya ganti pigtail fiber sekalian." },
      { label: "Tiket Hari Ini", photo: "bts-tower", match: /(tiket|tugas|pekerjaan|hari ini)/, q: "Apa tugas saya hari ini?", a: "4 tiket di Cluster Jakarta Selatan:\n• JKS-0171 Mampang: RRU sektor 2 mati, prioritas tinggi\n• JKS-0157 Pancoran: baut flange kendor\n• JKS-0194 Pasar Minggu: korosi ringan di leg\n• JKS-0142 Kebayoran Baru: inspeksi rutin\n\nUrutan paling dekat: Kebayoran Baru, Mampang, Pancoran, lalu Pasar Minggu." },
    ],
    board: {
      eyebrow: "Tiket Pekerjaan",
      place: "Cluster Jakarta Selatan",
      sub: "Region Jabodetabek, 6 site",
      total: "Tiket",
      statuses: [
        { id: "tinggi", label: "Prioritas Tinggi", tone: "bad" },
        { id: "antre", label: "Menunggu", tone: "warn" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "t1", title: "BTS Mampang · JKS-0171", meta: "800 m · Uptime 71%", note: "RRU sektor 2 mati sejak 06.20 WIB", status: "tinggi" },
        { id: "t2", title: "BTS Jatiasih · BKS-0226", meta: "Cluster Bekasi · Uptime 64%", note: "Lampu obstruksi mati", status: "tinggi" },
        { id: "t3", title: "BTS Pancoran · JKS-0157", meta: "1,2 km · Uptime 94%", note: "Baut flange kendor", status: "antre" },
        { id: "t4", title: "BTS Pasar Minggu · JKS-0194", meta: "1,9 km · Uptime 92%", note: "Korosi ringan di leg", status: "antre" },
        { id: "t5", title: "BTS Kebayoran Baru · JKS-0142", meta: "350 m · Uptime 99%", note: "Inspeksi rutin selesai 08.10 WIB", status: "selesai" },
      ],
    },
  },
  {
    slug: "site-inspector",
    no: "02",
    name: "Site Inspector",
    ai: "AI Site Inspection",
    desc: "Inspeksi rutin kondisi menara dan area site.",
    cards: [
      { title: "Inspect This Tower", body: "Check the tower in front of you" },
      { title: "Site Condition", body: "Check the fence, ground and access road" },
    ],
    features: [
      {
        slug: "ai-site-inspection",
        name: "AI Site Inspection",
        scene: "tower",
        tone: "warn",
        say: "Baut flange di ketinggian 18 m kendor dan ada korosi ringan di leg utara.",
        facts: [["Site", "BTS Pancoran (JKS-0157)"], ["Menara", "SST 52 m, 4 tenant"], ["Temuan", "Baut flange kendor, korosi ringan"], ["Batas tindak", "7 hari"]],
        action: { label: "Kirim temuan ke tim", done: "Temuan terkirim ke tim perawatan" },
      },
    ],
    flows: [
      { label: "Inspeksi Menara", photo: "bts-tower", match: /(menara|tower|inspeksi|periksa)/, q: "Inspeksi menara ini.", a: "BTS Pancoran (JKS-0157), menara SST 52 m, 4 tenant:\n• Baut flange di 18 m kendor, 3 baut\n• Korosi ringan di leg utara\n• Lampu obstruksi dan penangkal petir normal\n\nTingkat temuan: perlu tindakan dalam 7 hari." },
      { label: "Kondisi Area Site", photo: "bts-site", match: /(area|pagar|rumput|akses)/, q: "Bagaimana kondisi area site ini?", a: "Area site JKS-0157:\n• Pagar utuh, gembok berfungsi\n• Rumput 40 cm, sebaiknya dipangkas bulan ini\n• Penutup bak kontrol tergeletak di tanah\n• Jalan akses bisa dilewati mobil\n\nSaya catat 2 temuan ringan dari area ini." },
      { label: "Daftar Perangkat", photo: "bts-antenna", match: /(perangkat|inventaris|daftar|tenant)/, q: "Perangkat apa saja yang terpasang di site ini?", a: "Inventaris JKS-0157:\n• 8 antena sektoral untuk 4 tenant\n• 8 RRU, campuran Huawei dan Ericsson\n• 2 BBU dan 1 Baseband\n• 1 rectifier 48V, 4 baterai 100Ah\n• 1 genset 15 kVA\n\nSemuanya cocok dengan database aset, tidak ada perangkat asing." },
      { label: "Laporan Inspeksi", photo: "bts-cabinet", match: /(laporan|rekap|hasil|kirim)/, q: "Buat laporan inspeksi hari ini.", a: "Laporan sampai 11.20 WIB:\n• Site diperiksa: 3 dari 6\n• Temuan perlu tindakan: 2 (JKS-0157, JKS-0171)\n• Temuan ringan: 3\n• Site sesuai standar: 1\n\nFoto dan titik temuan sudah terlampir, laporan masuk ke dashboard perawatan." },
    ],
    board: {
      eyebrow: "Inspeksi Site",
      place: "Cluster Jakarta Selatan",
      sub: "6 site, jadwal inspeksi Desember",
      total: "Site Diperiksa",
      statuses: [
        { id: "tindak", label: "Perlu Tindakan", tone: "bad" },
        { id: "pantau", label: "Dipantau", tone: "warn" },
        { id: "sesuai", label: "Sesuai Standar", tone: "ok" },
      ],
      tasks: [
        { id: "n1", title: "BTS Pancoran · JKS-0157", meta: "SST 52 m · 4 tenant", note: "Baut flange kendor di 18 m", status: "tindak" },
        { id: "n2", title: "BTS Mampang · JKS-0171", meta: "SST 45 m · 3 tenant", note: "Grounding rusak, belum diperbaiki", status: "tindak" },
        { id: "n3", title: "BTS Pasar Minggu · JKS-0194", meta: "SST 40 m · 2 tenant", note: "Korosi ringan di leg", status: "pantau" },
        { id: "n4", title: "BTS Cibitung · BKS-0247", meta: "SST 45 m · 3 tenant", note: "Pagar site rusak", status: "pantau" },
        { id: "n5", title: "BTS Kebayoran Baru · JKS-0142", meta: "SST 42 m · 3 tenant", note: "Diperiksa 2 Desember, bersih", status: "sesuai" },
        { id: "n6", title: "BTS Tebet Timur · JKS-0163", meta: "SST 32 m · 2 tenant", note: "Diperiksa 28 November, bersih", status: "sesuai" },
      ],
    },
  },
  {
    slug: "power-technician",
    no: "03",
    name: "Power Technician",
    ai: "AI Power Monitor",
    desc: "Perawatan rectifier, baterai, dan genset site.",
    cards: [
      { title: "Check the Power", body: "See the rectifier and battery condition" },
      { title: "Genset Status", body: "Check fuel and running hours" },
    ],
    features: [
      {
        slug: "ai-power-check",
        name: "AI Power Check",
        scene: "power",
        tone: "bad",
        say: "Baterai 2 cuma 46% dan tegangannya turun. Cadangan listrik tinggal 40 menit.",
        facts: [["Site", "BTS Jatiasih (BKS-0226)"], ["Baterai", "4 unit 100Ah, unit 2 lemah"], ["Tegangan", "46,8 V saat berbeban"], ["Cadangan", "40 menit"]],
        action: { label: "Minta penggantian baterai", done: "Permintaan baterai terkirim" },
      },
    ],
    flows: [
      { label: "Cek Catu Daya", photo: "bts-cabinet", match: /(catu daya|listrik|baterai|rectifier)/, q: "Cek catu daya site ini.", a: "BTS Jatiasih (BKS-0226):\n• Rectifier 48V bekerja, beban 62%\n• Baterai 1, 3, dan 4: 92 sampai 96%\n• Baterai 2: 46%, tegangan turun saat berbeban\n\nKalau listrik padam sekarang, cadangan cuma 40 menit. Sebaiknya baterai 2 diganti minggu ini." },
      { label: "Status Genset", photo: "bts-site", match: /(genset|solar|bahan bakar|mesin)/, q: "Bagaimana kondisi genset di sini?", a: "Genset 15 kVA di BKS-0226:\n• Solar 60%, cukup untuk 11 jam\n• Jam operasi 1.240 jam, servis berikutnya di 1.300 jam\n• Uji nyala terakhir 12 Desember 2026, berhasil\n\nSaran: isi solar saat servis supaya sekali jalan." },
      { label: "Riwayat Listrik Padam", photo: "bts-tower", match: /(padam|mati listrik|pln|riwayat)/, q: "Berapa sering listrik padam di site ini?", a: "BKS-0226, 30 hari terakhir:\n• Listrik PLN padam 7 kali, total 9 jam\n• Genset menyala otomatis 6 kali, 1 kali gagal start\n• Uptime site 64%, paling rendah di Cluster Bekasi\n\nKegagalan start itu yang membuat site sempat mati 2 jam." },
      { label: "Jadwal Perawatan", photo: "bts-antenna", match: /(jadwal|perawatan|ganti|kapan)/, q: "Kapan baterai site ini harus diganti?", a: "Rencana perawatan catu daya:\n• BKS-0226 baterai 2: ganti minggu ini, umur 4 tahun\n• JKS-0171 baterai 1 dan 2: cek tegangan Januari 2027\n• BGR-0326 rectifier: kalibrasi Februari 2027\n\nStok baterai 100Ah di gudang teknik: 6 unit." },
    ],
    board: {
      eyebrow: "Catu Daya Site",
      place: "Cluster Bekasi",
      sub: "4 site, Region Jabodetabek",
      total: "Site Dipantau",
      statuses: [
        { id: "kritis", label: "Kritis", tone: "bad" },
        { id: "pantau", label: "Dipantau", tone: "warn" },
        { id: "normal", label: "Normal", tone: "ok" },
      ],
      tasks: [
        { id: "d1", title: "BTS Jatiasih · BKS-0226", meta: "Baterai 2 · 46%", note: "Cadangan tinggal 40 menit", status: "kritis" },
        { id: "d2", title: "BTS Puncak · BGR-0326", meta: "Genset 15 kVA · Solar 24%", note: "Sering dipakai, feeder putus", status: "kritis" },
        { id: "d3", title: "BTS Mampang · JKS-0171", meta: "Grounding rusak", note: "Risiko saat petir, cek Januari", status: "pantau" },
        { id: "d4", title: "BTS Cibitung · BKS-0247", meta: "Rectifier beban 71%", note: "Naik sejak tenant baru masuk", status: "pantau" },
        { id: "d5", title: "BTS Summarecon · BKS-0211", meta: "Baterai 4 unit · 96%", note: "Uji nyala genset berhasil", status: "normal" },
        { id: "d6", title: "BTS Harapan Indah · BKS-0239", meta: "Rectifier beban 48%", note: "Tidak ada alarm 30 hari terakhir", status: "normal" },
      ],
    },
  },
  {
    slug: "tower-climber",
    no: "04",
    name: "Tower Climber",
    ai: "AI Climb Safety",
    desc: "Keselamatan kerja di ketinggian dan pemasangan antena.",
    cards: [
      { title: "Is It Safe to Climb", body: "Check weather, permit and gear first" },
      { title: "Find the Anchor Point", body: "See where to clip your lanyard" },
    ],
    features: [
      {
        slug: "ai-climb-safety",
        name: "AI Climb Safety",
        scene: "climb",
        tone: "acc",
        say: "Titik jangkar di 24 m aman. Pasang lanyard di sini sebelum naik ke antena sektor 1.",
        facts: [["Site", "BTS Puncak (BGR-0326)"], ["Ketinggian kerja", "24 m dari 72 m"], ["Angin", "12 km per jam, aman"], ["Izin kerja", "WP-0914 berlaku"]],
        action: { label: "Mulai pendakian", done: "Pendakian tercatat, tim pemantau diberi tahu" },
      },
    ],
    flows: [
      { label: "Cek Keselamatan", photo: "bts-tower", match: /(aman|keselamatan|boleh naik|cuaca)/, q: "Aman tidak kalau saya naik sekarang?", a: "Kondisi di BTS Puncak (BGR-0326):\n• Angin 12 km per jam, batas aman 40 km per jam\n• Hujan diperkirakan 14.30 WIB, sisa waktu 2 jam\n• Izin kerja WP-0914 berlaku sampai 17.00 WIB\n• Harness dan lanyard lolos cek visual\n\nAman untuk naik, tapi selesaikan sebelum pukul 14.00 WIB." },
      { label: "Titik Jangkar", photo: "bts-antenna", match: /(jangkar|anchor|lanyard|kait)/, q: "Di mana titik jangkar yang aman?", a: "Untuk pekerjaan di antena sektor 1:\n• Titik jangkar utama di 24 m, dekat sambungan flange\n• Titik kedua di 26 m untuk perpindahan\n• Jangan pakai rangka di 22 m, ada korosi\n\nSelalu terkait di dua titik saat berpindah." },
      { label: "Pemasangan Antena", photo: "bts-site", match: /(pasang|antena|azimuth|tilt)/, q: "Pandu pemasangan antena ini.", a: "Antena sektor 1, pengganti unit lama:\n1. Pasang bracket di 24 m, torsi baut 45 Nm.\n2. Atur azimuth 30 derajat, tilt mekanis 4 derajat.\n3. Pasang jumper ke RRU, kencangkan konektor.\n4. Rapikan kabel dengan 4 pengikat per meter.\n\nAngka azimuth dan tilt saya tampilkan di lensa sambil kamu pasang." },
      { label: "Lapor dari Ketinggian", photo: "bts-cabinet", match: /(lapor|catat|hasil|selesai)/, q: "Catat hasil pekerjaan di atas.", a: "Pekerjaan di BGR-0326 tercatat:\n• Antena sektor 1 terpasang, azimuth 30 derajat, tilt 4 derajat\n• Feeder yang putus diganti 12 m\n• Foto sebelum dan sesudah tersimpan\n• Waktu di ketinggian: 1 jam 20 menit\n\nTim pemantau di bawah sudah diberi tahu kamu mulai turun." },
    ],
    board: {
      eyebrow: "Pekerjaan Ketinggian",
      place: "BTS Puncak (BGR-0326)",
      sub: "Menara SST 72 m, Cluster Bogor",
      total: "Pekerjaan",
      statuses: [
        { id: "izin", label: "Menunggu Izin", tone: "warn" },
        { id: "naik", label: "Dikerjakan", tone: "acc" },
        { id: "selesai", label: "Selesai", tone: "ok" },
      ],
      tasks: [
        { id: "r1", title: "Ganti feeder putus", meta: "24 m · Sektor 1", note: "Izin WP-0914, angin 12 km per jam", status: "naik" },
        { id: "r2", title: "Pasang antena sektor 1", meta: "24 m · Azimuth 30 derajat", note: "Menunggu feeder selesai", status: "izin" },
        { id: "r3", title: "Cek lampu obstruksi", meta: "72 m · Puncak menara", note: "Dikerjakan setelah hujan reda", status: "izin" },
        { id: "r4", title: "Ganti baut flange", meta: "18 m · JKS-0157 Pancoran", note: "Dijadwalkan besok pagi", status: "izin" },
        { id: "r5", title: "Rapikan kabel jumper", meta: "20 m · Sektor 3", note: "Selesai 09.40 WIB", status: "selesai" },
      ],
    },
  },
];

export const ROLES: Partial<Record<ClientId, Role[]>> = {
  ekspedisi: EKSPEDISI_ROLES,
  byd: BYD_ROLES,
  janjijiwa: GUDANG_ROLES,
  protelindo: LAPANGAN_ROLES,
};

export const getRoles = (client: ClientId): Role[] => ROLES[client] ?? [];
export const getRole = (client: ClientId, slug: unknown): Role | undefined => getRoles(client).find((r) => r.slug === slug);
export const getFeature = (role: Role | undefined, slug: unknown): Feature | undefined => role?.features.find((f) => f.slug === slug);
