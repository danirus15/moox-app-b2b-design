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
  scene: "sorting" | "verify" | "damage" | "loading" | "picking" | "handover" | "inspect";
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

export const ROLES: Partial<Record<ClientId, Role[]>> = { ekspedisi: EKSPEDISI_ROLES };

export const getRoles = (client: ClientId): Role[] => ROLES[client] ?? [];
export const getRole = (client: ClientId, slug: unknown): Role | undefined => getRoles(client).find((r) => r.slug === slug);
export const getFeature = (role: Role | undefined, slug: unknown): Feature | undefined => role?.features.find((f) => f.slug === slug);
