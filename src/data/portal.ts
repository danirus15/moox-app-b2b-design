import type { ClientId } from "@/lib/klien";

/**
 * Dashboard web (portal operasional) per jenis klien, mengikuti portal di moox-b2b-demo:
 * kolom kiri berisi aktivitas dari kacamata, kolom kanan berisi tab ringkasan, tabel, dan persetujuan.
 * Semua data adalah data demo statis.
 */
export type Tone = "ok" | "warn" | "bad" | "info";

/** Isi sel tabel: teks biasa, teks dengan keterangan, badge status, atau foto dari kacamata. */
export type Cell = string | { t: string; sub?: string; warn?: string } | { badge: string; tone: Tone } | { photo: string; sub?: string };
export type Column = { label: string; right?: boolean; mono?: boolean };

export type FeedItem = {
  id: string;
  role: string;
  time: string;
  /** waktu jawab AI, detik */
  sec: number;
  /** public/img/ai/<nama>.jpg */
  photo: string;
  q: string;
  a: string;
  actions: string[];
};

export type ApprovalStatus = "Menunggu" | "Disetujui" | "Ditolak";
export type Approval = {
  id: string;
  ref: string;
  title: string;
  value?: string;
  status: ApprovalStatus;
  reason: string;
  requestedBy: string;
  at: string;
  decision?: { by: string; at: string; note?: string };
};

export type PortalTab =
  | { id: string; label: string; kind: "summary" }
  | { id: string; label: string; kind: "approvals" }
  | { id: string; label: string; kind: "table"; caption: string; columns: Column[]; rows: Cell[][] };

export type Portal = {
  title: string;
  place: string;
  kpis: { label: string; value: string; tone?: Tone }[];
  /** daftar di tab Ringkasan, di samping persetujuan yang menunggu */
  todo: { title: string; rows: [string, string][] };
  feed: FeedItem[];
  approvals: Approval[];
  tabs: PortalTab[];
};

const summary = { id: "ringkasan", label: "Ringkasan", kind: "summary" } as const;
const approvals = { id: "persetujuan", label: "Persetujuan", kind: "approvals" } as const;

const EKSPEDISI: Portal = {
  title: "Portal Operasional Hub",
  place: "Hub Jakarta Selatan · shift pagi",
  kpis: [
    { label: "Paket hari ini", value: "1.284" },
    { label: "Terkirim", value: "812" },
    { label: "Terlambat", value: "23", tone: "warn" },
    { label: "Laporan kerusakan", value: "4", tone: "bad" },
  ],
  todo: {
    title: "Perlu tindakan hari ini",
    rows: [
      ["MX-240822 · Dapur Sari, cold chain", "Terlambat 25 mnt"],
      ["MX-241108 · Apotek Sehat", "Alamat tidak lengkap"],
      ["MX-250131 · salah jalur C", "Pindah ke Jalur B"],
      ["Truk B 9123 KXS", "2 paket belum dimuat"],
    ],
  },
  feed: [
    {
      id: "f1", role: "Courier", time: "10.31", sec: 1.8, photo: "doorstep",
      q: "Paket sudah diterima, simpan bukti pengirimannya.",
      a: "Bukti tersimpan untuk MX-240809. Diterima resepsionis Klinik Medika pukul 09.14 WIB.",
      actions: ["Status MX-240809 menjadi Terkirim", "Foto bukti dikirim ke pengirim"],
    },
    {
      id: "f2", role: "QC Staff", time: "10.12", sec: 2.6, photo: "damaged",
      q: "Cek kerusakan paket ini.",
      a: "Kardus penyok di sudut kanan atas, segel masih utuh. Tingkat kerusakan ringan, isi kemungkinan aman.",
      actions: ["Laporan DMG-0412 dibuat", "Klaim asuransi menunggu persetujuan"],
    },
    {
      id: "f3", role: "Sorting Staff", time: "09.58", sec: 1.6, photo: "parcel-250114",
      q: "Scan resi paket ini.",
      a: "MX-250114, layanan Reguler, tujuan Bandung (Kec. Coblong). Masukkan ke Jalur D.",
      actions: ["Paket tercatat di Jalur D"],
    },
    {
      id: "f4", role: "Outbound Staff", time: "09.40", sec: 2.2, photo: "truck",
      q: "Cek muatan truk B 9123 KXS.",
      a: "42 dari 44 paket sudah dimuat. Belum dimuat: MX-250206 dan MX-250308.",
      actions: ["Notifikasi dikirim ke supervisor outbound"],
    },
    {
      id: "f5", role: "Warehouse Operator", time: "09.15", sec: 1.9, photo: "warehouse-aisle",
      q: "Di mana paket MX-250402?",
      a: "Rak C-14 tingkat 2, sekitar 18 meter di depan kamu. Arah sudah tampil di lensa.",
      actions: ["Daftar ambil diperbarui"],
    },
  ],
  approvals: [
    {
      id: "APR-031", ref: "DMG-0412", title: "Klaim asuransi kardus penyok MX-250308", value: "Rp 350.000", status: "Menunggu",
      reason: "Klaim di atas Rp 250.000 perlu persetujuan supervisor.", requestedBy: "QC Staff", at: "10.12",
    },
    {
      id: "APR-030", ref: "MX-241304", title: "Jadwal ulang antar Sinta Dewi ke besok pagi", status: "Menunggu",
      reason: "Penerima minta jadwal ulang, melewati batas SLA Reguler.", requestedBy: "Courier", at: "09.51",
    },
    {
      id: "APR-028", ref: "MX-250131", title: "Pindahkan paket salah sortir ke Jalur B", status: "Disetujui",
      reason: "Perubahan jalur setelah truk dijadwalkan.", requestedBy: "Sorting Staff", at: "09.02",
      decision: { by: "Warehouse Supervisor", at: "09.05" },
    },
  ],
  tabs: [
    summary,
    {
      id: "paket", label: "Paket", kind: "table", caption: "12 paket di 3 rute kurir aktif",
      columns: [{ label: "Resi", mono: true }, { label: "Penerima" }, { label: "Layanan" }, { label: "Berat", right: true }, { label: "Rute" }, { label: "Status" }, { label: "Bukti" }],
      rows: [
        ["MX-240817", { t: "Rina Kartika", sub: "Jl. Kemang Raya" }, "Same Day", "1,2 kg", "Kemang", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-240822", { t: "Dapur Sari", sub: "Jl. Benda", warn: "Isi makanan beku" }, "Cold Chain", "4,5 kg", "Kemang", { badge: "Terlambat", tone: "warn" }, "-"],
        ["MX-240830", { t: "Bagus Pratama", sub: "Jl. Ampera Raya" }, "Reguler", "0,8 kg", "Kemang", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-240809", { t: "Klinik Medika", sub: "Jl. Bangka" }, "Same Day", "2,0 kg", "Kemang", { badge: "Terkirim", tone: "ok" }, { photo: "doorstep", sub: "via kacamata" }],
        ["MX-240836", { t: "Maya Lestari", sub: "Jl. Cipete Raya" }, "Reguler", "3,1 kg", "Kemang", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-240811", { t: "Toko Harapan", sub: "Jl. Antasari" }, "Kargo", "18 kg", "Kemang", { badge: "Terkirim", tone: "ok" }, { photo: "handover", sub: "via kacamata" }],
        ["MX-241102", { t: "Andi Saputra", sub: "Jl. Bulevar Ahmad Yani" }, "Reguler", "1,0 kg", "Bekasi Barat", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-241108", { t: "Apotek Sehat", sub: "Jl. KH Noer Ali", warn: "Alamat tidak lengkap" }, "Same Day", "0,6 kg", "Bekasi Barat", { badge: "Terlambat", tone: "warn" }, "-"],
        ["MX-241095", { t: "Lina Marlina", sub: "Jl. Harapan Indah Raya" }, "Reguler", "2,4 kg", "Bekasi Barat", { badge: "Terkirim", tone: "ok" }, { photo: "parcels", sub: "via kacamata" }],
        ["MX-241311", { t: "Kevin Wijaya", sub: "Jl. Pahlawan Seribu" }, "Same Day", "1,7 kg", "Serpong", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-241318", { t: "Bengkel Jaya", sub: "Jl. Raya Serpong" }, "Kargo", "26 kg", "Serpong", { badge: "Dalam perjalanan", tone: "info" }, "-"],
        ["MX-241304", { t: "Sinta Dewi", sub: "Jl. Ciater Raya", warn: "Minta jadwal ulang" }, "Reguler", "0,5 kg", "Serpong", { badge: "Terlambat", tone: "warn" }, "-"],
      ],
    },
    {
      id: "insiden", label: "Insiden", kind: "table", caption: "Kerusakan dan salah sortir yang dilaporkan lewat kacamata",
      columns: [{ label: "ID", mono: true }, { label: "Resi", mono: true }, { label: "Jenis" }, { label: "Temuan AI" }, { label: "Pelapor" }, { label: "Status" }, { label: "Bukti" }],
      rows: [
        ["DMG-0412", "MX-250308", "Kardus penyok", { t: "Sudut kanan atas penyok, segel utuh", sub: "Kerusakan ringan" }, "QC Staff", { badge: "Menunggu persetujuan", tone: "warn" }, { photo: "damaged" }],
        ["MIS-0207", "MX-250131", "Salah jalur", { t: "Di Jalur C, seharusnya Jalur B (Surabaya)" }, "Sorting Staff", { badge: "Selesai", tone: "ok" }, { photo: "hub" }],
        ["MIS-0206", "MX-250127", "Salah jalur", { t: "Di Jalur D, seharusnya Jalur A (Depok)" }, "Sorting Staff", { badge: "Baru", tone: "info" }, { photo: "conveyor" }],
        ["LOD-0119", "MX-250206", "Belum dimuat", { t: "Tertinggal di area staging, truk B 9123 KXS" }, "Outbound Staff", { badge: "Baru", tone: "info" }, { photo: "truck" }],
      ],
    },
    approvals,
  ],
};

const BYD: Portal = {
  title: "Portal Produksi",
  place: "BYD Subang Plant · shift 1",
  kpis: [
    { label: "Mesin berjalan", value: "11 / 16" },
    { label: "Rata-rata OEE", value: "84%" },
    { label: "Dalam perawatan", value: "3", tone: "warn" },
    { label: "Work order terbuka", value: "4" },
  ],
  todo: {
    title: "Perlu tindakan hari ini",
    rows: [
      ["PT-02 Oven Curing", "Suhu 186°C, batas 185°C"],
      ["ST-04 Hydraulic Press 800T", "Seal silinder bocor"],
      ["WD-03 Laser Welding Cell", "Kalibrasi optik"],
      ["Quality Gate · unit #A2291", "2 titik las di bawah standar"],
    ],
  },
  feed: [
    {
      id: "f1", role: "Teknisi Maintenance", time: "10.24", sec: 2.3, photo: "byd-oven",
      q: "Berapa suhu oven ini?",
      a: "Oven Curing PT-02 saat ini 186°C, di atas batas 185°C. Periksa burner zona 3 dan sensor suhu.",
      actions: ["Work order WO-1187 dibuat", "Notifikasi ke supervisor Paint Shop"],
    },
    {
      id: "f2", role: "Operator Produksi", time: "10.02", sec: 2.0, photo: "byd-hydraulic",
      q: "Kenapa mesin ini berhenti?",
      a: "Hydraulic Press 800T (ST-04) dihentikan untuk perawatan: kebocoran seal silinder utama sejak 07.40.",
      actions: ["Status ST-04 menjadi Perawatan"],
    },
    {
      id: "f3", role: "QC Inspector", time: "09.47", sec: 2.8, photo: "byd-welding",
      q: "Cek titik las di panel ini.",
      a: "2 dari 48 titik las di bawah standar: diameter 5,2 mm, minimal 5,5 mm. Unit perlu ditahan.",
      actions: ["Temuan QC-0921 dicatat", "Unit #A2291 ditahan di Quality Gate"],
    },
    {
      id: "f4", role: "Operator Produksi", time: "09.20", sec: 1.7, photo: "byd-robot",
      q: "Kapan jadwal servis robot ini?",
      a: "Robot Spot Welding #2 (WD-02): servis berikutnya 21 Desember, sekitar 140 jam operasi lagi.",
      actions: [],
    },
  ],
  approvals: [
    {
      id: "APR-114", ref: "WO-1185", title: "Beli seal kit silinder untuk ST-04", value: "Rp 18.500.000", status: "Menunggu",
      reason: "Pembelian suku cadang di atas Rp 10 juta perlu persetujuan kepala plant.", requestedBy: "Teknisi Maintenance", at: "10.06",
    },
    {
      id: "APR-113", ref: "WO-1187", title: "Lembur teknisi Sabtu untuk servis oven PT-02", value: "Rp 2.400.000", status: "Menunggu",
      reason: "Lembur di luar jadwal shift.", requestedBy: "Teknisi Maintenance", at: "10.26",
    },
    {
      id: "APR-110", ref: "QC-0921", title: "Tahan unit #A2291 untuk las ulang", status: "Disetujui",
      reason: "Unit keluar dari line di luar jadwal.", requestedBy: "QC Inspector", at: "09.48",
      decision: { by: "Supervisor Produksi", at: "09.52" },
    },
  ],
  tabs: [
    summary,
    {
      id: "mesin", label: "Mesin", kind: "table", caption: "16 mesin di 4 area produksi",
      columns: [{ label: "Kode", mono: true }, { label: "Mesin" }, { label: "Area" }, { label: "Status" }, { label: "OEE", right: true }, { label: "Suhu", right: true }],
      rows: [
        ["ST-01", { t: "Press Line 2500T", sub: "Line 1" }, "Stamping", { badge: "Berjalan", tone: "ok" }, "87%", "42°C"],
        ["ST-02", { t: "Press Line 1600T", sub: "Line 2" }, "Stamping", { badge: "Berjalan", tone: "ok" }, "81%", "39°C"],
        ["ST-03", { t: "Blanking Machine", sub: "Line 3" }, "Stamping", { badge: "Idle", tone: "info" }, "64%", "31°C"],
        ["ST-04", { t: "Hydraulic Press 800T", sub: "Line 3", warn: "Seal silinder bocor" }, "Stamping", { badge: "Perawatan", tone: "warn" }, "0%", "28°C"],
        ["ST-05", { t: "Die Change Cart", sub: "Area Die" }, "Stamping", { badge: "Berjalan", tone: "ok" }, "92%", "30°C"],
        ["WD-01", { t: "Robot Spot Welding #1", sub: "Body Line 1" }, "Welding", { badge: "Berjalan", tone: "ok" }, "90%", "55°C"],
        ["WD-02", { t: "Robot Spot Welding #2", sub: "Body Line 1" }, "Welding", { badge: "Berjalan", tone: "ok" }, "88%", "57°C"],
        ["WD-03", { t: "Laser Welding Cell", sub: "Body Line 2" }, "Welding", { badge: "Perawatan", tone: "warn" }, "0%", "34°C"],
        ["WD-04", { t: "Sealer Robot", sub: "Body Line 2" }, "Welding", { badge: "Idle", tone: "info" }, "71%", "33°C"],
        ["PT-01", { t: "E-Coat Tank", sub: "Pre-treatment" }, "Paint", { badge: "Berjalan", tone: "ok" }, "85%", "32°C"],
        ["PT-02", { t: "Oven Curing", sub: "Oven 1", warn: "Suhu di atas batas" }, "Paint", { badge: "Berjalan", tone: "ok" }, "89%", "186°C"],
        ["PT-03", { t: "Robot Cat Topcoat", sub: "Booth 2" }, "Paint", { badge: "Idle", tone: "info" }, "66%", "26°C"],
        ["AS-01", { t: "Battery Pack Marriage", sub: "Final Line" }, "Assembly", { badge: "Berjalan", tone: "ok" }, "83%", "29°C"],
        ["AS-02", { t: "Torque Tool Station", sub: "Trim Line" }, "Assembly", { badge: "Berjalan", tone: "ok" }, "91%", "27°C"],
        ["AS-03", { t: "Wheel Alignment", sub: "Final Line" }, "Assembly", { badge: "Perawatan", tone: "warn" }, "0%", "25°C"],
        ["AS-04", { t: "End-of-Line Tester", sub: "Quality Gate" }, "Assembly", { badge: "Berjalan", tone: "ok" }, "86%", "30°C"],
      ],
    },
    {
      id: "work-order", label: "Work Order", kind: "table", caption: "Work order dan temuan yang dibuat lewat kacamata",
      columns: [{ label: "WO", mono: true }, { label: "Mesin" }, { label: "Masalah" }, { label: "Prioritas" }, { label: "Teknisi" }, { label: "Status" }, { label: "Bukti" }],
      rows: [
        ["WO-1187", { t: "Oven Curing", sub: "PT-02" }, { t: "Suhu 186°C, di atas batas 185°C", sub: "Cek burner zona 3" }, { badge: "Tinggi", tone: "bad" }, "Andi S.", { badge: "Baru", tone: "info" }, { photo: "byd-oven" }],
        ["WO-1185", { t: "Hydraulic Press 800T", sub: "ST-04" }, { t: "Seal silinder utama bocor" }, { badge: "Tinggi", tone: "bad" }, "Rudi H.", { badge: "Menunggu suku cadang", tone: "warn" }, { photo: "byd-hydraulic" }],
        ["QC-0921", { t: "Body Line 1", sub: "Unit #A2291" }, { t: "2 dari 48 titik las di bawah 5,5 mm" }, { badge: "Sedang", tone: "warn" }, "Dewi K.", { badge: "Dikerjakan", tone: "info" }, { photo: "byd-welding" }],
        ["WO-1179", { t: "Laser Welding Cell", sub: "WD-03" }, { t: "Kalibrasi optik terjadwal" }, { badge: "Rendah", tone: "info" }, "Bayu P.", { badge: "Dikerjakan", tone: "info" }, { photo: "byd-line" }],
        ["WO-1172", { t: "Press Line 1600T", sub: "ST-02" }, { t: "Getaran berlebih di motor utama" }, { badge: "Sedang", tone: "warn" }, "Rudi H.", { badge: "Selesai", tone: "ok" }, { photo: "byd-press" }],
      ],
    },
    approvals,
  ],
};

const JANJIJIWA: Portal = {
  title: "Portal Gudang",
  place: "Gudang Cikarang · Kawasan Industri Jababeka",
  kpis: [
    { label: "Total SKU", value: "12" },
    { label: "Stok menipis", value: "3", tone: "warn" },
    { label: "Stok habis", value: "1", tone: "bad" },
    { label: "Opname hari ini", value: "3" },
  ],
  todo: {
    title: "Perlu restock",
    rows: [
      ["Krimer Kental Manis · Rak B1", "Habis (min 48)"],
      ["Biji Kopi Robusta · Rak A2", "42 / 80 kg"],
      ["Susu Oat · Chiller 1", "36 / 60 liter"],
      ["Sirup Karamel · Rak C2", "9 / 20 botol"],
    ],
  },
  feed: [
    {
      id: "f1", role: "Staf Gudang", time: "10.18", sec: 1.9, photo: "stock-rack",
      q: "Cek stok di rak ini.",
      a: "Rak A2, Biji Kopi Robusta Temanggung: 42 kg, di bawah minimum 80 kg. Saya sarankan pesan 100 kg.",
      actions: ["Usulan PO-0318 dibuat"],
    },
    {
      id: "f2", role: "Staf Gudang", time: "09.55", sec: 1.6, photo: "syrup",
      q: "Sirup karamel tinggal berapa?",
      a: "Rak C2, Sirup Karamel: 9 botol, minimum 20. Sudah saya tambahkan ke usulan PO yang sama.",
      actions: ["PO-0318 diperbarui"],
    },
    {
      id: "f3", role: "Picker", time: "09.30", sec: 2.1, photo: "rack-aisle",
      q: "Di mana krimer kental manis?",
      a: "Rak B1, tetapi stok kosong. Gudang Tangerang masih punya 60 kaleng, 58 km dari sini.",
      actions: ["Permintaan transfer TRF-077 dibuat"],
    },
    {
      id: "f4", role: "Kepala Gudang", time: "09.02", sec: 2.4, photo: "warehouse",
      q: "Hitung stok cup 16 oz di rak ini.",
      a: "Terhitung 4.180 pcs, di sistem 4.200 pcs. Selisih 20 pcs (0,5%), masih dalam toleransi 1%.",
      actions: ["Hasil opname OPN-1203 dicatat"],
    },
  ],
  approvals: [
    {
      id: "APR-052", ref: "PO-0318", title: "Restock Robusta 100 kg dan Sirup Karamel 24 botol", value: "Rp 12.750.000", status: "Menunggu",
      reason: "PO di atas Rp 10 juta perlu persetujuan kepala gudang.", requestedBy: "Staf Gudang", at: "10.18",
    },
    {
      id: "APR-051", ref: "TRF-077", title: "Transfer 36 kaleng krimer dari Gudang Tangerang", status: "Menunggu",
      reason: "Transfer antar gudang perlu persetujuan gudang asal.", requestedBy: "Picker", at: "09.31",
    },
    {
      id: "APR-049", ref: "OPN-1203", title: "Sesuaikan selisih opname cup 16 oz (-20 pcs)", status: "Disetujui",
      reason: "Penyesuaian stok di sistem.", requestedBy: "Kepala Gudang", at: "09.03",
      decision: { by: "Kepala Gudang", at: "09.10" },
    },
  ],
  tabs: [
    summary,
    {
      id: "stok", label: "Stok", kind: "table", caption: "12 SKU di Gudang Cikarang",
      columns: [{ label: "SKU", mono: true }, { label: "Barang" }, { label: "Lokasi" }, { label: "Stok", right: true }, { label: "Minimum", right: true }, { label: "Status" }],
      rows: [
        ["KP-001", { t: "Biji Kopi Arabika Gayo", sub: "Kopi" }, "Rak A1", "128 kg", "80 kg", { badge: "Aman", tone: "ok" }],
        ["KP-002", { t: "Biji Kopi Robusta Temanggung", sub: "Kopi" }, "Rak A2", "42 kg", "80 kg", { badge: "Menipis", tone: "warn" }],
        ["KP-003", { t: "Espresso House Blend", sub: "Kopi" }, "Rak A3", "96 kg", "60 kg", { badge: "Aman", tone: "ok" }],
        ["SS-001", { t: "Susu UHT Full Cream", sub: "Susu" }, "Chiller 1", "340 liter", "200 liter", { badge: "Aman", tone: "ok" }],
        ["SS-002", { t: "Susu Oat", sub: "Susu" }, "Chiller 1", "36 liter", "60 liter", { badge: "Menipis", tone: "warn" }],
        ["SS-003", { t: "Krimer Kental Manis", sub: "Susu" }, "Rak B1", "0 kaleng", "48 kaleng", { badge: "Habis", tone: "bad" }],
        ["PM-001", { t: "Gula Aren Cair", sub: "Pemanis" }, "Rak C1", "85 liter", "50 liter", { badge: "Aman", tone: "ok" }],
        ["PM-002", { t: "Sirup Hazelnut", sub: "Pemanis" }, "Rak C2", "24 botol", "20 botol", { badge: "Aman", tone: "ok" }],
        ["PM-003", { t: "Sirup Karamel", sub: "Pemanis" }, "Rak C2", "9 botol", "20 botol", { badge: "Menipis", tone: "warn" }],
        ["KM-001", { t: "Cup Plastik 16 oz", sub: "Kemasan" }, "Rak D1", "4.180 pcs", "3.000 pcs", { badge: "Aman", tone: "ok" }],
        ["KM-002", { t: "Tutup Cup", sub: "Kemasan" }, "Rak D1", "3.900 pcs", "3.000 pcs", { badge: "Aman", tone: "ok" }],
        ["KM-003", { t: "Sedotan", sub: "Kemasan" }, "Rak D2", "6.500 pcs", "5.000 pcs", { badge: "Aman", tone: "ok" }],
      ],
    },
    {
      id: "mutasi", label: "Mutasi Stok", kind: "table", caption: "Opname, transfer, dan penerimaan barang hari ini",
      columns: [{ label: "ID", mono: true }, { label: "Jenis" }, { label: "Barang" }, { label: "Jumlah", right: true }, { label: "Oleh" }, { label: "Waktu", mono: true }, { label: "Status" }, { label: "Bukti" }],
      rows: [
        ["OPN-1203", "Opname", { t: "Cup Plastik 16 oz", sub: "Rak D1" }, "-20 pcs", "Kepala Gudang", "09.02", { badge: "Selesai", tone: "ok" }, { photo: "warehouse" }],
        ["OPN-1202", "Opname", { t: "Gula Aren Cair", sub: "Rak C1" }, "0", "Staf Gudang", "08.41", { badge: "Selesai", tone: "ok" }, { photo: "stock-check" }],
        ["OPN-1201", "Opname", { t: "Espresso House Blend", sub: "Rak A3" }, "-2 kg", "Staf Gudang", "08.20", { badge: "Selesai", tone: "ok" }, { photo: "rack-full" }],
        ["TRF-077", "Transfer masuk", { t: "Krimer Kental Manis", sub: "Dari Gudang Tangerang" }, "+36 kaleng", "Picker", "09.31", { badge: "Menunggu persetujuan", tone: "warn" }, { photo: "rack-aisle" }],
        ["RCV-0412", "Penerimaan", { t: "Susu UHT Full Cream", sub: "PT Susu Nusantara" }, "+120 liter", "Staf Gudang", "07.55", { badge: "Selesai", tone: "ok" }, { photo: "stock-rack" }],
      ],
    },
    approvals,
  ],
};

const PROTELINDO: Portal = {
  title: "Portal Pemeliharaan Site",
  place: "Region Jabodetabek · 14 site",
  kpis: [
    { label: "Site aktif", value: "7 / 14" },
    { label: "Perlu perhatian", value: "4", tone: "warn" },
    { label: "Dalam perbaikan", value: "3", tone: "bad" },
    { label: "Rata-rata uptime", value: "89,6%" },
  ],
  todo: {
    title: "Jadwal kunjungan hari ini",
    rows: [
      ["BTS Puncak · BGR-0326", "Feeder putus"],
      ["BTS Jatiasih · BKS-0226", "Lampu obstruksi mati"],
      ["BTS Mampang · JKS-0171", "Grounding rusak"],
      ["BTS Pancoran · JKS-0157", "Baut flange kendor"],
    ],
  },
  feed: [
    {
      id: "f1", role: "Teknisi Lapangan", time: "10.40", sec: 2.5, photo: "bts-tower",
      q: "Cek kondisi tower ini.",
      a: "BTS Pancoran (JKS-0157): 3 baut flange di leg B kendor. Risiko sedang, kencangkan dengan torsi 250 Nm.",
      actions: ["Temuan INS-2207 dibuat", "Tiket perbaikan ke tim Jakarta Selatan"],
    },
    {
      id: "f2", role: "Teknisi Lapangan", time: "10.05", sec: 2.2, photo: "bts-cabinet",
      q: "Apa isi kabinet ini?",
      a: "Rectifier 48V dengan 4 modul, 2 baterai 48V 100Ah, dan MCB 63A. Modul rectifier ke-3 menyala alarm.",
      actions: ["Alarm modul rectifier dicatat"],
    },
    {
      id: "f3", role: "Inspektor Site", time: "09.38", sec: 2.9, photo: "bts-antenna",
      q: "Antena ini milik operator apa?",
      a: "3 sektor milik operator A dan 2 sektor milik operator B. Tilt sektor 2 tercatat 6°, terukur 4°.",
      actions: ["Temuan INS-2205 dibuat"],
    },
    {
      id: "f4", role: "Inspektor Site", time: "08.55", sec: 1.8, photo: "bts-site",
      q: "Laporkan pagar site yang rusak.",
      a: "BTS Cibitung (BKS-0247): pagar sisi timur roboh sepanjang 3 meter. Estimasi biaya perbaikan Rp 7,8 juta.",
      actions: ["Temuan INS-2203 dibuat", "Permintaan biaya dikirim"],
    },
  ],
  approvals: [
    {
      id: "APR-208", ref: "INS-2198", title: "Ganti feeder BTS Puncak (BGR-0326)", value: "Rp 24.000.000", status: "Menunggu",
      reason: "Pekerjaan di atas Rp 20 juta perlu persetujuan manajer region.", requestedBy: "Teknisi Lapangan", at: "08.12",
    },
    {
      id: "APR-207", ref: "INS-2203", title: "Perbaiki pagar BTS Cibitung (BKS-0247)", value: "Rp 7.800.000", status: "Menunggu",
      reason: "Biaya vendor sipil di luar kontrak bulanan.", requestedBy: "Inspektor Site", at: "08.56",
    },
    {
      id: "APR-204", ref: "INS-2207", title: "Kencangkan baut flange BTS Pancoran", status: "Disetujui",
      reason: "Pekerjaan di ketinggian perlu izin kerja.", requestedBy: "Teknisi Lapangan", at: "10.41",
      decision: { by: "Koordinator Cluster", at: "10.44" },
    },
  ],
  tabs: [
    summary,
    {
      id: "site", label: "Site", kind: "table", caption: "14 site di 3 cluster",
      columns: [{ label: "Kode", mono: true }, { label: "Site" }, { label: "Cluster" }, { label: "Tinggi", right: true }, { label: "Tenant", right: true }, { label: "Uptime", right: true }, { label: "Status" }],
      rows: [
        ["JKS-0142", { t: "BTS Kebayoran Baru", sub: "Jl. Senopati" }, "Jakarta Selatan", "42 m", "3", "99%", { badge: "Aktif", tone: "ok" }],
        ["JKS-0157", { t: "BTS Pancoran", sub: "Jl. Gatot Subroto", warn: "Baut flange kendor" }, "Jakarta Selatan", "52 m", "4", "94%", { badge: "Perlu perhatian", tone: "warn" }],
        ["JKS-0163", { t: "BTS Tebet Timur", sub: "Jl. Tebet Raya" }, "Jakarta Selatan", "32 m", "2", "100%", { badge: "Aktif", tone: "ok" }],
        ["JKS-0171", { t: "BTS Mampang", sub: "Jl. Mampang Prapatan", warn: "Grounding rusak" }, "Jakarta Selatan", "45 m", "3", "71%", { badge: "Perbaikan", tone: "bad" }],
        ["JKS-0188", { t: "BTS Cilandak", sub: "Jl. TB Simatupang" }, "Jakarta Selatan", "52 m", "5", "99%", { badge: "Aktif", tone: "ok" }],
        ["JKS-0194", { t: "BTS Pasar Minggu", sub: "Jl. Raya Ragunan", warn: "Korosi ringan di leg" }, "Jakarta Selatan", "40 m", "2", "92%", { badge: "Perlu perhatian", tone: "warn" }],
        ["BKS-0211", { t: "BTS Summarecon Bekasi", sub: "Jl. Bulevar Ahmad Yani" }, "Bekasi", "42 m", "4", "100%", { badge: "Aktif", tone: "ok" }],
        ["BKS-0226", { t: "BTS Jatiasih", sub: "Jl. Raya Jatiasih", warn: "Lampu obstruksi mati" }, "Bekasi", "52 m", "3", "64%", { badge: "Perbaikan", tone: "bad" }],
        ["BKS-0239", { t: "BTS Harapan Indah", sub: "Jl. Harapan Indah Raya" }, "Bekasi", "32 m", "2", "98%", { badge: "Aktif", tone: "ok" }],
        ["BKS-0247", { t: "BTS Cibitung", sub: "Jl. Raya Teuku Umar", warn: "Pagar site rusak" }, "Bekasi", "45 m", "3", "93%", { badge: "Perlu perhatian", tone: "warn" }],
        ["BGR-0305", { t: "BTS Sentul City", sub: "Jl. MH Thamrin Sentul" }, "Bogor", "52 m", "4", "99%", { badge: "Aktif", tone: "ok" }],
        ["BGR-0318", { t: "BTS Cibinong", sub: "Jl. Raya Mayor Oking" }, "Bogor", "42 m", "3", "97%", { badge: "Aktif", tone: "ok" }],
        ["BGR-0326", { t: "BTS Puncak", sub: "Jl. Raya Puncak", warn: "Feeder putus kena angin" }, "Bogor", "72 m", "2", "58%", { badge: "Perbaikan", tone: "bad" }],
        ["BGR-0331", { t: "BTS Dramaga", sub: "Jl. Raya Dramaga", warn: "Rumput site tinggi" }, "Bogor", "40 m", "2", "91%", { badge: "Perlu perhatian", tone: "warn" }],
      ],
    },
    {
      id: "temuan", label: "Temuan Inspeksi", kind: "table", caption: "Temuan yang dicatat lewat kacamata",
      columns: [{ label: "ID", mono: true }, { label: "Site" }, { label: "Temuan AI" }, { label: "Risiko" }, { label: "Oleh" }, { label: "Status" }, { label: "Bukti" }],
      rows: [
        ["INS-2207", { t: "BTS Pancoran", sub: "JKS-0157" }, { t: "3 baut flange leg B kendor" }, { badge: "Sedang", tone: "warn" }, "Teknisi Lapangan", { badge: "Dikerjakan", tone: "info" }, { photo: "bts-tower" }],
        ["INS-2206", { t: "BTS Pancoran", sub: "JKS-0157" }, { t: "Alarm modul rectifier ke-3" }, { badge: "Sedang", tone: "warn" }, "Teknisi Lapangan", { badge: "Baru", tone: "info" }, { photo: "bts-cabinet" }],
        ["INS-2205", { t: "BTS Cilandak", sub: "JKS-0188" }, { t: "Tilt antena sektor 2 tidak sesuai data" }, { badge: "Rendah", tone: "info" }, "Inspektor Site", { badge: "Baru", tone: "info" }, { photo: "bts-antenna" }],
        ["INS-2203", { t: "BTS Cibitung", sub: "BKS-0247" }, { t: "Pagar sisi timur roboh 3 m" }, { badge: "Sedang", tone: "warn" }, "Inspektor Site", { badge: "Menunggu persetujuan", tone: "warn" }, { photo: "bts-site" }],
        ["INS-2198", { t: "BTS Puncak", sub: "BGR-0326" }, { t: "Feeder putus kena angin kencang" }, { badge: "Tinggi", tone: "bad" }, "Teknisi Lapangan", { badge: "Menunggu persetujuan", tone: "warn" }, { photo: "bts-tower" }],
      ],
    },
    approvals,
  ],
};

export const PORTAL: Partial<Record<ClientId, Portal>> = {
  ekspedisi: EKSPEDISI,
  byd: BYD,
  janjijiwa: JANJIJIWA,
  protelindo: PROTELINDO,
};

export const getPortal = (client: ClientId): Portal | undefined => PORTAL[client];

/** URL tab dashboard (tanpa awalan klien). Ringkasan memakai /dashboard tanpa query. */
export const portalHref = (tab: string) => (tab === "ringkasan" ? "/dashboard" : `/dashboard?tab=${tab}`);
