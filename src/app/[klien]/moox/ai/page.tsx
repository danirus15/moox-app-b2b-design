"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  AudioLines,
  Camera,
  MessagesSquare,
  SquarePen,
  X,
  Mic,
  SendHorizontal,
  Square,
  Video,
  ScanLine,
  MapPin,
  Activity,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Volume2,
  VolumeX,
  CornerDownRight,
} from "lucide-react";
import type { Role } from "@/data/roles";
import { getKlien } from "@/lib/klien";
import BackButton from "@/components/BackButton";
import MooxBackground from "@/components/MooxBackground";
import { CLIENT_LOGO, isIndustrial, useClient, type ClientId, useKlienRouter, useKlienSlug, useRole } from "@/lib/client";

type Msg = {
  id: number;
  role: "user" | "ai";
  kind: "text" | "image";
  text?: string;
  tint?: string;
  src?: string;
  /** Rekomendasi pertanyaan lanjutan di bawah jawaban AI */
  suggestions?: string[];
};

/**
 * `photo` = yang sedang dilihat kacamata; selalu tampil sebelum pertanyaannya. null hanya untuk perintah
 * kamera/audio (ambil foto, rekam), karena di situ hasil tangkapannya justru jawaban MOO.
 */
type Flow = { q: string; a: string; image?: string; photo: string | null; followUps?: string[] };
const img = (name: string) => `/img/ai/${name}.jpg`;

/** Foto untuk pertanyaan bebas yang tidak punya foto sendiri. */
const CLIENT_PHOTO: Record<ClientId, string> = {
  ekspedisi: img("parcel-240817"),
  byd: img("byd-robot"),
  janjijiwa: img("stock-check"),
  protelindo: img("bts-site"),
  indomaret: img("indomaret-shelf"),
};

// Cycled per voice command: 2x text, then an image result.
const generalFlows = (client: ClientId): Flow[] => [
  {
    photo: CLIENT_PHOTO[client],
    q: "How much battery is left on the glasses?",
    a: "Your MOO battery is at 80%, enough for about 4 hours of use.",
  },
  {
    photo: img("cafe"),
    q: "Navigate me to the nearest café.",
    a: "The nearest café is 400 m away. Navigation is now active on your lenses.",
  },
  {
    photo: null,
    q: "Take a photo of the view in front of me.",
    a: "Here's the photo 📸 I've saved it to your album.",
    image: "from-amber-400 to-orange-600",
  },
];

// Suggestion card: record a short clip (not part of the voice cycle).
const videoFlow: Flow = {
  photo: null,
  q: "Record a video of what I'm seeing.",
  a: "Recording done 🎥 I've saved the 15-second clip to your album.",
  image: "from-rose-300 to-orange-400",
};

// Kartu saran gudang: cek stok barang di depan kacamata, dan cari raknya.
const stockFlow: Flow = {
  q: "Check the stock of this item.",
  photo: img("stock-check"),
  a: "This is Biji Kopi Arabika Aceh Gayo (KP-001). Stock left: 128 kg, above the 80 kg minimum, so it's safe. Next restock is estimated in about 2 weeks.",
};
const rackFlow: Flow = {
  q: "Which rack is this item stored on?",
  photo: img("stock-rack"),
  a: "This is Espresso House Blend (KP-003). It's stored on Rack A3, Warehouse Cikarang, second shelf from the bottom, 96 kg in stock. I've shown the route on your lenses.",
};
// Skenario BYD: panduan dan status mesin produksi
// Pertanyaan lanjutan setelah mesin dikenali
const MACHINE_FOLLOWUPS: Flow[] = [
  {
    photo: img("byd-robot"),
    q: "Berapa nomor seri mesin ini?",
    a: "Saya akan membaca nomor seri dari nameplate mesin. Mohon arahkan kamera agar tulisan terlihat jelas.\n\nNomor seri terbaca: R2K-210F-23-04817 (FANUC R-2000iC/210F).",
  },
  {
    photo: img("byd-robot"),
    q: "Kapan terakhir kali mesin ini diservis?",
    a: "Saya akan mencari riwayat maintenance berdasarkan ID atau nomor seri mesin.\n\nServis terakhir 27 November 2026: penggantian grease reducer dan kalibrasi gripper. Servis berikutnya dijadwalkan 18 Desember 2026.",
  },
  {
    photo: img("byd-robot"),
    q: "Berapa umur mesin ini?",
    a: "Saya akan memeriksa tanggal produksi atau tanggal instalasi dari database aset jika tersedia.\n\nMesin diproduksi Maret 2023 dan dipasang di Welding Shop Juni 2023, jadi umurnya sekitar 3,5 tahun.",
  },
  {
    photo: img("byd-robot"),
    q: "Tampilkan manual mesin ini.",
    a: "Saya akan mencari manual teknis berdasarkan merek dan model mesin yang teridentifikasi.\n\nManual FANUC R-2000iC/210F ditemukan: Operator Manual (312 halaman) dan Maintenance Manual (188 halaman). Bagian yang relevan sudah saya tampilkan di lensa kamu.",
  },
];
const ALL_FOLLOWUPS = (): Flow[] => [...MACHINE_FOLLOWUPS, ...BTS_FOLLOWUPS, ...INDO_FOLLOWUPS, ...EKSPEDISI_FOLLOWUPS];
const followUpsAfter = (q: string) => MACHINE_FOLLOWUPS.filter((f) => f.q !== q).map((f) => f.q);
for (const f of MACHINE_FOLLOWUPS) f.followUps = followUpsAfter(f.q);

// Skenario Indomaret: produk dan planogram rak toko
const INDO_FOLLOWUPS: Flow[] = [
  {
    photo: img("indomaret-shelf"),
    q: "Tolong identifikasi produk ini.",
    a: "Produk ini akan saya identifikasi berdasarkan kemasan, merek, barcode, dan database produk Indomaret.\n\nIni So Klin Softergent kemasan pouch, kategori Deterjen Cair. Harga di label Rp 9.850 dengan promo Ramadhan Penuh Berkah.",
  },
  {
    photo: img("indomaret-shelf"),
    q: "Berapa jumlah jenis produk di rak ini?",
    a: "Saya akan menghitung variasi SKU yang terlihat pada rak.\n\nTerlihat 14 SKU: 5 varian So Klin, 4 varian Wipol, 2 Super Pell, 2 Cif, dan 1 sabun cuci piring.",
  },
  {
    photo: img("indomaret-shelf"),
    q: "Apakah produk ini termasuk kategori minuman?",
    a: "Saya akan memeriksa kategori produk berdasarkan database merchandise.\n\nBukan. So Klin Softergent masuk kategori Kebutuhan Rumah Tangga, subkategori Deterjen.",
  },
  {
    photo: img("indomaret-shelf"),
    q: "Di mana lokasi produk ini seharusnya ditempatkan?",
    a: "Saya akan mencari planogram atau aturan penempatan produk yang berlaku untuk toko ini.\n\nMenurut planogram Indomaret Kemang Raya, So Klin Softergent ada di Rak Kebutuhan Rumah (R-06), shelf kedua dari atas, di sebelah kiri Wipol. Posisinya sekarang sudah sesuai.",
  },
];
for (const f of INDO_FOLLOWUPS) f.followUps = INDO_FOLLOWUPS.filter((x) => x.q !== f.q).map((x) => x.q);

const indoShelfFlow: Flow = {
  q: "Produk apa saja yang ada di rak ini?",
  photo: img("indomaret-shelf"),
  a: "Saya mendeteksi beberapa produk makanan, minuman, dan kebutuhan rumah tangga. Saya akan mengidentifikasi nama produk dan kategorinya.\n\nRak ini adalah Rak Kebutuhan Rumah (R-06). Produk yang terdeteksi:\n• So Klin Softergent dan So Klin Pewangi (deterjen)\n• Wipol (pembersih lantai)\n• Super Pell (pembersih lantai)\n• Cif (cairan pembersih)\nSemua label harga promo sudah terpasang.",
  followUps: INDO_FOLLOWUPS.map((f) => f.q),
};
const indoLocationFlow: Flow = INDO_FOLLOWUPS[3];

// Skenario ekspedisi: paket, rute kurir, dan bukti antar
const EKSPEDISI_FOLLOWUPS: Flow[] = [
  {
    photo: img("parcel-240817"),
    q: "Siapa penerima paket ini?",
    a: "Penerima: Rina Kartika, Jl. Kemang Raya No. 21, Jakarta Selatan. Nomor telepon disamarkan: 0812 •••• 4471.\n\nCatatan pengiriman: titip ke resepsionis kalau penerima tidak ada di tempat.",
  },
  {
    photo: img("street"),
    q: "Apa rute tercepat untuk pengiriman berikutnya?",
    a: "Rute tercepat dari posisi kamu: lewat Jl. Kemang Selatan lalu belok kiri ke Jl. Benda. Jarak 1,2 km, sekitar 6 menit.\n\nJl. Kemang Raya sedang padat, jadi saya hindari. Arah jalan sudah tampil di lensa kamu.",
  },
  {
    photo: img("parcels"),
    q: "Paket mana yang harus diantar duluan?",
    a: "Dahulukan 2 paket ini:\n• MX-240817 (Same Day): batas 12.00 WIB\n• MX-240822 (Cold Chain): terlambat 25 menit, isi makanan beku\n\nSisanya layanan Reguler, bisa diantar sampai pukul 18.00 WIB.",
  },
  {
    photo: img("doorstep"),
    q: "Catat bukti pengiriman paket ini.",
    a: "Bukti pengiriman tersimpan untuk MX-240817:\n• Foto paket di meja resepsionis\n• Diterima oleh: Dimas (resepsionis)\n• Pukul 10.42 WIB, lokasi sesuai alamat\n\nStatus paket sudah berubah menjadi Terkirim.",
  },
];
for (const f of EKSPEDISI_FOLLOWUPS) f.followUps = EKSPEDISI_FOLLOWUPS.filter((x) => x.q !== f.q).map((x) => x.q);

const parcelScanFlow: Flow = {
  photo: img("parcel-240817"),
  q: "Scan resi paket ini.",
  a: "Resi terbaca: MX-240817, layanan Same Day.\n• Penerima: Rina Kartika, Kemang\n• Berat 1,2 kg, 1 koli\n• Batas antar 12.00 WIB\n\nKondisi kemasan baik dan segel utuh. Paket ini ada di rute kamu hari ini, urutan ke-3.",
  followUps: EKSPEDISI_FOLLOWUPS.map((f) => f.q),
};
const parcelRouteFlow: Flow = EKSPEDISI_FOLLOWUPS[1];

// Skenario Protelindo: inspeksi site BTS
const BTS_FOLLOWUPS: Flow[] = [
  {
    photo: img("bts-tower"),
    q: "Apa nama site BTS ini?",
    a: "Saya akan mencari nama site berdasarkan ID BTS atau GPS jika data lokasi tersedia.\n\nNama site: BTS Kebayoran Baru, ID JKS-0142, Cluster Jakarta Selatan. Koordinat -6,2297, 106,8094.",
  },
  {
    photo: img("bts-antenna"),
    q: "Siapa vendor perangkat BTS ini?",
    a: "Saya akan mencoba mengenali vendor melalui label dan model perangkat, seperti Huawei, Ericsson, atau Nokia.\n\nDi site ini ada perangkat Huawei (BBU5900 dan RRU 3965) untuk tenant Telkomsel, dan Ericsson (Baseband 6630) untuk tenant XL.",
  },
  {
    photo: img("bts-cabinet"),
    q: "Perangkat apa yang ada di dalam kabinet ini?",
    a: "Saya akan mengidentifikasi perangkat berdasarkan label, bentuk fisik, dan dokumentasi konfigurasi.\n\nDi kabinet ini terlihat 1 unit Huawei BBU5900, rectifier 48V, 2 baterai 100Ah, dan ODF untuk kabel fiber.",
  },
  {
    photo: img("bts-site"),
    q: "Tampilkan daftar perangkat yang ada di BTS ini.",
    a: "Saya akan menampilkan inventaris perangkat site berdasarkan database aset yang tersedia.\n\nInventaris site JKS-0142:\n• 6 antena sektoral (3 tenant)\n• 6 RRU (Huawei dan Ericsson)\n• 2 BBU / Baseband\n• 1 rectifier 48V dan 4 baterai\n• 1 genset 15 kVA\n• Lampu obstruksi, grounding, dan penangkal petir",
  },
];
for (const f of BTS_FOLLOWUPS) f.followUps = BTS_FOLLOWUPS.filter((x) => x.q !== f.q).map((x) => x.q);

const btsIdFlow: Flow = {
  q: "BTS apa yang sedang saya periksa?",
  photo: img("bts-site"),
  a: "Saya akan membantu mengidentifikasi site BTS berdasarkan label aset, kode site, dan informasi perangkat yang terlihat.\n\nIni adalah site BTS Kebayoran Baru (JKS-0142), menara SST 42 m di Jl. Senopati, 350 m dari kamu. Status aktif, uptime 99%, 3 tenant.\n\nTemuan dari foto: penutup bak kontrol tergeletak di tanah, ada karat di rangka dasar genset, dan vegetasi mulai menutupi pagar. Mau saya catat sebagai temuan inspeksi?",
  followUps: BTS_FOLLOWUPS.map((f) => f.q),
};
const btsDevicesFlow: Flow = BTS_FOLLOWUPS[3];

const machineIdFlow: Flow = {
  q: "Mesin apa yang sedang saya periksa?",
  photo: img("byd-robot"),
  a: "Saya akan mencoba mengenali mesin berdasarkan bentuk, label, model, dan informasi yang terlihat melalui kamera.\n\nIni adalah Robot Spot Welding #1 (WD-01) di Welding Shop, Body Line 1, sedang memegang panel pintu. Status: berjalan, OEE 90%, suhu motor 55°C.",
  followUps: MACHINE_FOLLOWUPS.map((f) => f.q),
};
const machineGuideFlow: Flow = {
  photo: img("byd-press"),
  q: "Pandu saya untuk menyalakan mesin ini.",
  a: "Ini Press Line 2500T (ST-01), Stamping Shop Line 1.\n1. Nyalakan power utama, tunggu 2 menit untuk pemanasan.\n2. Pastikan die sudah terkunci, lalu tekan Ready.\n3. Atur suhu oli hidrolik ke 45°C.\n4. Jalankan 1 stroke uji dan periksa hasil part.\nSetiap langkah akan saya tampilkan di lensa kamu.",
};
const machineStatusFlow: Flow = {
  photo: img("byd-hydraulic"),
  q: "Bagaimana status mesin ini?",
  a: "Hydraulic Press 800T (ST-04) sedang dalam perawatan: seal silinder utama sedang diganti. Perkiraan kembali beroperasi pukul 14.00 WIB. Produksi Line 3 dipindah sementara ke Blanking Machine.",
};
const audioFlow: Flow = {
  photo: null,
  q: "Record audio for 30 seconds.",
  a: "Recording done 🎙️ I've saved the 30-second audio clip to your album.",
};

const ANALYZE_REPLY =
  "In this photo I can see a happy golden puppy running toward you on the grass, with your hands reaching out to catch it. The light is bright and the puppy is right in the center. Want me to write a caption or save it to your album?";

/** Simple keyword reply for typed questions (demo only). */
function replyFor(text: string, client: ClientId = "janjijiwa"): Flow {
  const t = text.toLowerCase();
  const [battery, cafe, takePhoto] = generalFlows(client);
  if (client === "ekspedisi") {
    const f = EKSPEDISI_FOLLOWUPS.find((x) => x.q.toLowerCase() === t.trim());
    if (f) return { ...f, q: text };
    if (/(penerima|alamat|siapa)/.test(t)) return { ...EKSPEDISI_FOLLOWUPS[0], q: text };
    if (/(rute|arah|jalan|navigasi)/.test(t)) return { ...EKSPEDISI_FOLLOWUPS[1], q: text };
    if (/(duluan|prioritas|terlambat|urutan)/.test(t)) return { ...EKSPEDISI_FOLLOWUPS[2], q: text };
    if (/(bukti|terkirim|diterima)/.test(t)) return { ...EKSPEDISI_FOLLOWUPS[3], q: text };
    if (/(resi|paket|scan)/.test(t)) return { ...parcelScanFlow, q: text };
  }
  if (client === "indomaret") {
    const f = INDO_FOLLOWUPS.find((x) => x.q.toLowerCase() === t.trim());
    if (f) return { ...f, q: text };
    if (/(identifikasi|produk ini apa|kenali)/.test(t)) return { ...INDO_FOLLOWUPS[0], q: text };
    if (/(jumlah jenis|berapa jenis|sku)/.test(t)) return { ...INDO_FOLLOWUPS[1], q: text };
    if (/(kategori|minuman)/.test(t)) return { ...INDO_FOLLOWUPS[2], q: text };
    if (/(lokasi|ditempatkan|planogram|di mana|dimana)/.test(t)) return { ...INDO_FOLLOWUPS[3], q: text };
    if (/(rak|produk|shelf)/.test(t)) return { ...indoShelfFlow, q: text };
  }
  if (client === "protelindo") {
    const f = BTS_FOLLOWUPS.find((x) => x.q.toLowerCase() === t.trim());
    if (f) return { ...f, q: text };
    if (/(nama site|nama bts)/.test(t)) return { ...BTS_FOLLOWUPS[0], q: text };
    if (/(vendor|huawei|ericsson|nokia)/.test(t)) return { ...BTS_FOLLOWUPS[1], q: text };
    if (/(kabinet|cabinet)/.test(t)) return { ...BTS_FOLLOWUPS[2], q: text };
    if (/(daftar|inventaris|list)/.test(t)) return { ...BTS_FOLLOWUPS[3], q: text };
    if (/(bts|site|menara|tower)/.test(t)) return { ...btsIdFlow, q: text };
  }
  if (isIndustrial(client)) {
    const f = MACHINE_FOLLOWUPS.find((x) => x.q.toLowerCase() === t.trim());
    if (f) return { ...f, q: text };
    if (/(seri|serial)/.test(t)) return { ...MACHINE_FOLLOWUPS[0], q: text };
    if (/(servis|service|maintenance terakhir)/.test(t)) return { ...MACHINE_FOLLOWUPS[1], q: text };
    if (/(umur|usia|age)/.test(t)) return { ...MACHINE_FOLLOWUPS[2], q: text };
    if (/(manual)/.test(t)) return { ...MACHINE_FOLLOWUPS[3], q: text };
    if (/(status|kondisi|rusak|maintenance|perawatan)/.test(t)) return { ...machineStatusFlow, q: text };
    if (/(guide|panduan|start|nyala|cara)/.test(t)) return { ...machineGuideFlow, q: text };
    if (/(mesin apa|kenali|identif|machine|mesin)/.test(t)) return { ...machineIdFlow, q: text };
  }
  if (client === "janjijiwa") {
    if (/(rak|rack|lokasi|where|dimana|di mana)/.test(t)) return { ...rackFlow, q: text };
    if (/(stock|stok)/.test(t)) return { ...stockFlow, q: text };
  }
  if (/(battery|baterai)/.test(t)) return { ...battery, q: text };
  if (/(navigat|café|cafe|route|arah)/.test(t)) return { ...cafe, q: text };
  if (/(audio|suara|voice memo)/.test(t)) return { ...audioFlow, q: text };
  if (/(video|record|rekam)/.test(t)) return { ...videoFlow, q: text };
  if (/(photo|foto|picture|capture)/.test(t)) return { ...takePhoto, q: text };
  return { photo: CLIENT_PHOTO[client], q: text, a: "On it! I'll show the answer on your lenses in a moment." };
}

/** Bacakan teks dengan text-to-speech bawaan browser. Bahasa dipilih otomatis (Indonesia / Inggris). */
function speakText(text: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const clean = text.replace(/[•\n]+/g, ". ").replace(/\s+/g, " ").trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = /\b(saya|yang|ini|dan|akan|adalah|di)\b/i.test(text) ? "id-ID" : "en-US";
  const voice = synth.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase()));
  if (voice) u.voice = voice;
  u.rate = 1.02;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  synth.speak(u);
}
function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

let uid = 1;
const nextId = () => uid++;

/** Giliran user: foto yang ditangkap kacamata dulu, baru pertanyaannya. */
const ask = (f: Pick<Flow, "q" | "photo">): Msg[] => [
  ...(f.photo ? [{ id: nextId(), role: "user", kind: "image", src: f.photo } as const] : []),
  { id: nextId(), role: "user", kind: "text", text: f.q },
];
/** Satu tanya jawab lengkap. */
const exchange = (f: Flow): Msg[] => [...ask(f), { id: nextId(), role: "ai", kind: "text", text: f.a, suggestions: f.followUps }];

// Preset conversations previewable from the left menu via ?demo=<state>.
function demoMessages(demo: string | null, client: ClientId): Msg[] {
  switch (demo) {
    case "ek-scan":
    case "ek-receiver":
    case "ek-route":
    case "ek-priority":
    case "ek-proof": {
      const f = [parcelScanFlow, ...EKSPEDISI_FOLLOWUPS][["ek-scan", "ek-receiver", "ek-route", "ek-priority", "ek-proof"].indexOf(demo)];
      return exchange(f);
    }
    case "im-shelf":
      return exchange(indoShelfFlow);
    case "im-id":
    case "im-count":
    case "im-cat":
    case "im-loc": {
      const f = INDO_FOLLOWUPS[["im-id", "im-count", "im-cat", "im-loc"].indexOf(demo)];
      return exchange(f);
    }
    case "pt-id":
      return exchange(btsIdFlow);
    case "pt-name":
    case "pt-vendor":
    case "pt-cabinet":
    case "pt-list": {
      const f = BTS_FOLLOWUPS[["pt-name", "pt-vendor", "pt-cabinet", "pt-list"].indexOf(demo)];
      return exchange(f);
    }
    case "byd-id":
      return exchange(machineIdFlow);
    case "byd-guide":
      return exchange(machineGuideFlow);
    case "byd-status":
      return exchange(machineStatusFlow);
    case "byd-oee":
      return [
        ...ask({ photo: img("byd-welding"), q: "Mesin mana di Welding Shop yang di bawah target hari ini?" }),
        { id: nextId(), role: "ai", kind: "text", text: "Target OEE 85%. Di Welding Shop:\n• Sealer Robot (WD-04): 71%, idle 40 menit menunggu part\n• Laser Welding Cell (WD-03): sedang perawatan\nRobot Spot Welding #1 dan #2 sesuai target (90% dan 88%)." },
      ];
    case "byd-temp":
      return [
        ...ask({ photo: img("byd-oven"), q: "Apakah suhu oven curing normal?" }),
        { id: nextId(), role: "ai", kind: "text", text: "Oven Curing (PT-02) ada di 180°C, masih dalam batas normal 175 sampai 185°C. Stabil selama 2 jam terakhir. Saya akan kasih peringatan kalau lewat dari 185°C." },
      ];
    case "byd-schedule":
      return [
        ...ask({ photo: img("byd-line"), q: "Mesin apa saja yang dijadwalkan perawatan minggu ini?" }),
        { id: nextId(), role: "ai", kind: "text", text: "Ada 3 mesin minggu ini:\n• Hydraulic Press 800T (ST-04): hari ini, ganti seal\n• Laser Welding Cell (WD-03): hari ini, pembersihan lensa\n• Wheel Alignment (AS-03): Kamis, kalibrasi sensor\nMau saya ingatkan ke teknisinya?" },
      ];
    case "stok":
      return exchange(stockFlow);
    case "lokasi":
      return [
        ...ask({ photo: img("syrup"), q: "Where is the caramel syrup stored?" }),
        { id: nextId(), role: "ai", kind: "text", text: "Sirup Karamel (PM-003) is on Rack C2, Warehouse Cikarang, top shelf on the left. Only 9 bottles left, below the 20 bottle minimum. I've shown the route on your lenses." },
      ];
    case "multi":
      return [
        ...ask({ photo: img("oat-milk"), q: "How much oat milk do we have in every warehouse?" }),
        { id: nextId(), role: "ai", kind: "text", text: "Susu Oat (SS-002) across 3 warehouses:\n• Cikarang: 36 L (low, minimum 60 L)\n• Bekasi: 120 L\n• Tangerang: 64 L\nTotal 220 L. Want me to request a 40 L transfer from Bekasi to Cikarang?" },
        { id: nextId(), role: "user", kind: "text", text: "Yes, do it." },
        { id: nextId(), role: "ai", kind: "text", text: "Done. Transfer request TR-1208 for 40 L oat milk from Bekasi to Cikarang has been sent to the warehouse lead." },
      ];
    case "layout":
      return [
        ...ask({ photo: img("warehouse"), q: "Show me the layout of the Cikarang warehouse." }),
        { id: nextId(), role: "ai", kind: "text", text: "Warehouse Cikarang has 4 zones:\n• Zone A (Rack A1 to A3): coffee beans\n• Zone B (Rack B1 and Chiller 1): dairy and creamer\n• Zone C (Rack C1 and C2): sweeteners and syrups\n• Zone D (Rack D1 and D2): cups, lids and straws\nThe loading dock is next to Zone D. I've put the map on your lenses." },
      ];
    case "menipis":
      return [
        ...ask({ photo: img("warehouse-aisle"), q: "Which items are running low this week?" }),
        { id: nextId(), role: "ai", kind: "text", text: "3 items are below minimum and 1 is out of stock in Warehouse Cikarang:\n• Biji Kopi Robusta Temanggung: 42 / 80 kg\n• Susu Oat: 36 / 60 L\n• Sirup Karamel: 9 / 20 bottles\n• Krimer Kental Manis: out of stock\nShall I prepare a purchase order?" },
      ];
    case "text":
      return exchange(generalFlows(client)[0]);
    case "foto":
      return [
        { id: nextId(), role: "user", kind: "text", text: generalFlows(client)[2].q },
        { id: nextId(), role: "ai", kind: "text", text: "Sure! Taking the photo now 📸" },
        { id: nextId(), role: "ai", kind: "image", src: "/img/album/ugc-3.webp" },
        { id: nextId(), role: "ai", kind: "text", text: "Saved to your album." },
      ];
    case "analisa":
      return [
        { id: nextId(), role: "user", kind: "image", src: "/img/album/ugc-2.webp" },
        { id: nextId(), role: "user", kind: "text", text: "Please analyze this photo." },
        { id: nextId(), role: "ai", kind: "text", text: ANALYZE_REPLY },
      ];
    default:
      return [];
  }
}

/* ── MOOX AI mark (same artwork as the floating AI button) ── */
function Orb({ size = 176, active = false, client = "janjijiwa" }: { size?: number; active?: boolean; client?: ClientId }) {
  const big = size > 60;
  const wide = big && client !== "janjijiwa";
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center transition-transform duration-500 ${active ? "scale-110" : "scale-100"}`}
      style={{ width: wide ? 240 : size, height: size }}
    >
      {big && (
        <>
          {/* soft teal glow */}
          <span className="absolute -inset-[10%] rounded-full bg-[radial-gradient(circle,rgb(var(--glow-rgb)_/_0.25)_0%,transparent_65%)] blur-xl" />
          {active && <span className="absolute inset-[8%] animate-ping rounded-full bg-[var(--acc2)]/20" />}
        </>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={big ? CLIENT_LOGO[client].src : "/img/icon-ai.webp"}
        alt={big ? CLIENT_LOGO[client].alt : "MOOX AI"}
        className={`relative h-full w-full object-contain ${big ? `drop-shadow-[0_8px_24px_rgb(var(--glow-rgb)_/_0.25)] ${CLIENT_LOGO[client].darkClass ?? ""}` : ""} ${active && big ? "animate-pulse" : ""}`}
      />
    </div>
  );
}

/* ── Chat history (demo data) ── */
type HistoryItem = { title: string; preview: string; time: string; demo: string };
const bydHistory: { group: string; items: HistoryItem[] }[] = [
  {
    group: "Today",
    items: [
      { title: "Mesin apa yang sedang saya periksa?", preview: "Ini Press Line 2500T (ST-01) di Stamping Shop…", time: "09:20", demo: "byd-id" },
      { title: "Menyalakan Press Line 2500T", preview: "Nyalakan power utama, tunggu 2 menit…", time: "09:12", demo: "byd-guide" },
      { title: "Status Hydraulic Press 800T", preview: "Sedang perawatan, kembali pukul 14.00…", time: "08:47", demo: "byd-status" },
      { title: "Welding Shop di bawah target", preview: "Sealer Robot 71%, menunggu part…", time: "08:05", demo: "byd-oee" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { title: "Suhu oven curing", preview: "180°C, masih dalam batas normal…", time: "15:40", demo: "byd-temp" },
      { title: "Jadwal perawatan minggu ini", preview: "3 mesin, 2 di antaranya hari ini…", time: "10:02", demo: "byd-schedule" },
    ],
  },
];

const ekspedisiHistory: { group: string; items: HistoryItem[] }[] = [
  {
    group: "Today",
    items: [
      { title: "Bukti pengiriman", preview: "Diterima Dimas (resepsionis), 10.42 WIB…", time: "10:43", demo: "ek-proof" },
      { title: "Siapa penerima paket ini?", preview: "Rina Kartika, Jl. Kemang Raya No. 21…", time: "10:33", demo: "ek-receiver" },
      { title: "Scan resi paket ini", preview: "MX-240817, Same Day, batas 12.00 WIB…", time: "10:31", demo: "ek-scan" },
      { title: "Rute tercepat berikutnya", preview: "Lewat Kemang Selatan, 1,2 km, 6 menit…", time: "10:12", demo: "ek-route" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { title: "Paket yang harus diantar duluan", preview: "2 paket: Same Day dan Cold Chain…", time: "08:05", demo: "ek-priority" },
    ],
  },
];
const indomaretHistory: { group: string; items: HistoryItem[] }[] = [
  {
    group: "Today",
    items: [
      { title: "Produk apa saja yang ada di rak ini?", preview: "Rak Kebutuhan Rumah (R-06): So Klin, Wipol…", time: "09:28", demo: "im-shelf" },
      { title: "Tolong identifikasi produk ini", preview: "So Klin Softergent pouch, Rp 9.850…", time: "09:15", demo: "im-id" },
      { title: "Lokasi produk seharusnya", preview: "Rak R-06, shelf kedua dari atas…", time: "08:52", demo: "im-loc" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { title: "Jumlah jenis produk di rak", preview: "14 SKU terlihat di rak…", time: "17:05", demo: "im-count" },
      { title: "Apakah ini kategori minuman?", preview: "Bukan, masuk Kebutuhan Rumah Tangga…", time: "13:40", demo: "im-cat" },
    ],
  },
];
const protelindoHistory: { group: string; items: HistoryItem[] }[] = [
  {
    group: "Today",
    items: [
      { title: "BTS apa yang sedang saya periksa?", preview: "Site BTS Kebayoran Baru (JKS-0142)…", time: "09:18", demo: "pt-id" },
      { title: "Siapa vendor perangkat BTS ini?", preview: "Huawei untuk Telkomsel, Ericsson untuk XL…", time: "09:02", demo: "pt-vendor" },
      { title: "Perangkat di dalam kabinet", preview: "BBU5900, rectifier 48V, 2 baterai…", time: "08:41", demo: "pt-cabinet" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { title: "Daftar perangkat BTS Kebayoran Baru", preview: "6 antena, 6 RRU, 2 BBU, genset 15 kVA…", time: "16:10", demo: "pt-list" },
      { title: "Nama site BTS ini", preview: "BTS Kebayoran Baru, JKS-0142…", time: "11:25", demo: "pt-name" },
    ],
  },
];
const jjHistory: { group: string; items: HistoryItem[] }[] = [
  {
    group: "Today",
    items: [
      { title: "Stock check: Arabika Aceh Gayo", preview: "128 kg left, above the 80 kg minimum…", time: "09:48", demo: "stok" },
      { title: "Where is the caramel syrup?", preview: "Rack C2, Warehouse Cikarang, top shelf…", time: "09:20", demo: "lokasi" },
      { title: "Oat milk across all warehouses", preview: "Cikarang 36 L, Bekasi 120 L, Tangerang 64 L…", time: "08:05", demo: "multi" },
    ],
  },
  {
    group: "Yesterday",
    items: [
      { title: "Cikarang warehouse layout", preview: "Zone A coffee, B dairy, C sweeteners, D packaging…", time: "16:32", demo: "layout" },
      { title: "Items running low this week", preview: "3 items are below minimum, 1 is out of stock…", time: "10:14", demo: "menipis" },
    ],
  },
];

/** Isi layar AI per klien: dua kartu saran di layar kosong dan riwayat obrolan. */
type Scenario = {
  cards: { icon: typeof ScanLine; title: string; body: string; flow: Flow }[];
  history: { group: string; items: HistoryItem[] }[];
};
/** Skenario untuk role user: kartu dari flows[0] dan flows[1], riwayat dari semua flows (?demo=1..n). */
const roleFlows = (role: Role): Flow[] =>
  role.flows.map((f) => ({ photo: img(f.photo), q: f.q, a: f.a, followUps: role.flows.filter((x) => x.q !== f.q).map((x) => x.q) }));
const roleScenario = (role: Role): Scenario => {
  const flows = roleFlows(role);
  return {
    cards: role.cards.map((c, i) => ({ ...c, icon: i === 0 ? ScanLine : ArrowUpRight, flow: flows[i] })),
    history: [
      {
        group: "Today",
        items: role.flows.map((f, i) => ({
          title: f.q,
          preview: `${f.a.split("\n")[0].slice(0, 48)}…`,
          time: ["10:31", "10:12", "09:40", "08:15"][i],
          demo: String(i + 1),
        })),
      },
    ],
  };
};
const roleMessages = (role: Role, demo: string | null): Msg[] => {
  const f = roleFlows(role)[Number(demo) - 1];
  return f ? exchange(f) : [];
};

const SCENARIOS: Record<ClientId, Scenario> = {
  ekspedisi: {
    cards: [
      { icon: ScanLine, title: "Scan This Parcel", body: "Read the waybill of the parcel in your hand", flow: parcelScanFlow },
      { icon: MapPin, title: "Find the Fastest Route", body: "Get directions to your next delivery", flow: parcelRouteFlow },
    ],
    history: ekspedisiHistory,
  },
  byd: {
    cards: [
      { icon: ScanLine, title: "Identify This Machine", body: "Recognize the machine you are looking at", flow: machineIdFlow },
      { icon: Activity, title: "Check Machine Status", body: "See if this machine is running, idle or in maintenance", flow: machineStatusFlow },
    ],
    history: bydHistory,
  },
  janjijiwa: {
    cards: [
      { icon: ScanLine, title: "Check This Stock", body: "Look at an item to see how much is left", flow: stockFlow },
      { icon: MapPin, title: "Find the Rack", body: "Find which rack this item is stored on", flow: rackFlow },
    ],
    history: jjHistory,
  },
  protelindo: {
    cards: [
      { icon: ScanLine, title: "Identify This BTS", body: "Recognize the BTS site you are inspecting", flow: btsIdFlow },
      { icon: Activity, title: "Site Devices", body: "Show the equipment installed at this BTS", flow: btsDevicesFlow },
    ],
    history: protelindoHistory,
  },
  indomaret: {
    cards: [
      { icon: ScanLine, title: "Scan This Shelf", body: "See which products are on the shelf in front of you", flow: indoShelfFlow },
      { icon: MapPin, title: "Find Product Location", body: "Check where this product should be placed", flow: indoLocationFlow },
    ],
    history: indomaretHistory,
  },
};

function HistoryIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

/** Slide-in panel (from the right) listing past conversations. */
function HistoryDrawer({
  open,
  current,
  onClose,
  onSelect,
  onNewChat,
  history,
}: {
  history: { group: string; items: HistoryItem[] }[];
  open: boolean;
  current: string | null;
  onClose: () => void;
  onSelect: (demo: string) => void;
  onNewChat: () => void;
}) {
  return (
    <div className={`absolute inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close history"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={`absolute inset-0 bg-[#0a1214]/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />

      {/* panel */}
      <aside
        className={`absolute inset-y-0 right-0 flex w-[84%] flex-col rounded-l-[32px] bg-[var(--pg)]/95 shadow-[-12px_0_40px_-12px_rgba(10,18,20,0.35)] backdrop-blur-xl transition-transform duration-300 ease-out dark:bg-[#081538]/95 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-12">
          <h2 className="text-[20px] font-semibold tracking-tight text-ink">Chat history</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            tabIndex={open ? 0 : -1}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5">
          <button
            type="button"
            onClick={onNewChat}
            tabIndex={open ? 0 : -1}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition active:scale-[0.98]"
          >
            <SquarePen className="h-4 w-4" />
            New chat
          </button>
        </div>

        <div className="no-scrollbar mt-5 flex-1 space-y-5 overflow-y-auto px-5 pb-6">
          {history.map((g) => (
            <section key={g.group}>
              <p className="px-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/40">{g.group}</p>
              <div className="mt-2 space-y-1.5">
                {g.items.map((it) => {
                  const active = current === it.demo;
                  return (
                    <button
                      key={it.title}
                      type="button"
                      tabIndex={open ? 0 : -1}
                      onClick={() => onSelect(it.demo)}
                      className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition ${
                        active
                          ? "bg-white shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10"
                          : "hover:bg-white/60 dark:hover:bg-white/5"
                      }`}
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${active ? "bg-[var(--tint)] text-[var(--acc)]" : "bg-white/80 text-ink/50 dark:bg-white/10"}`}>
                        <MessagesSquare className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[14px] font-semibold text-ink">{it.title}</span>
                          <span className="shrink-0 text-[11px] text-ink/40">{it.time}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-ink/50">{it.preview}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

      </aside>
    </div>
  );
}

/* ── Suggestion card ── */
function SuggestionCard({
  icon,
  iconBg,
  title,
  body,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  body: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col rounded-3xl bg-white/70 p-4 text-left shadow-[0_8px_24px_-12px_rgba(28,43,75,0.18)] ring-1 ring-white/80 backdrop-blur-xl transition active:scale-[0.98] disabled:opacity-60 dark:bg-white/[0.06] dark:ring-white/10"
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg}`}>{icon}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink/70 ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <span className="mt-4 text-[14px] font-semibold text-ink">{title}</span>
      <span className="mt-1 text-[12px] leading-snug text-ink/50">{body}</span>
    </button>
  );
}

function MooxAIChat() {
  const router = useKlienRouter();
  const searchParams = useSearchParams();
  const demo = searchParams.get("demo");
  const client = useClient();
  const role = useRole();
  // Klien tanpa album: hasil foto, video, dan audio disimpan ke HP
  const noAlbum = getKlien(useKlienSlug())?.noAlbum;
  const local = (text: string) => (noAlbum ? text.replace("to your album", "to your phone") : text);
  const scenario = role ? roleScenario(role) : SCENARIOS[client];
  const base = role ? `/role/${role.slug}/ai` : "/moox/ai";
  const [speaking, setSpeaking] = useState<string | null>(null);
  // Bisu: jawaban tidak dibacakan otomatis (disimpan di browser)
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    try {
      setMuted(localStorage.getItem("moox-tts-muted") === "1");
    } catch {}
  }, []);
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem("moox-tts-muted", next ? "1" : "0");
    } catch {}
    if (next) {
      stopSpeaking();
      setSpeaking(null);
    }
  };
  const autoSay = (text: string) => {
    if (!muted) say(text);
  };
  const say = (text: string) => {
    setSpeaking(text);
    speakText(text, () => setSpeaking((cur) => (cur === text ? null : cur)));
  };
  // Hentikan suara saat keluar dari halaman
  useEffect(() => () => stopSpeaking(), []);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [listening, setListening] = useState(false);
  const [userLive, setUserLive] = useState<string | null>(null); // null=none, ""=processing, text=typing
  const [aiLive, setAiLive] = useState(false);
  const [input, setInput] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const listeningRef = useRef(false);
  const stepRef = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autostop = useRef<ReturnType<typeof setTimeout> | null>(null);

  const busy = userLive !== null || aiLive;
  const hasChat = messages.length > 0 || busy;

  // Preload a preset state when opened from the left menu (?demo=...).
  const [prevDemo, setPrevDemo] = useState<string | null | undefined>(undefined);
  if (demo !== prevDemo) {
    setPrevDemo(demo);
    setMessages(role ? roleMessages(role, demo) : demoMessages(demo, client).map((m) => (m.text ? { ...m, text: local(m.text) } : m)));
    setUserLive(null);
    setAiLive(false);
  }

  useEffect(() => {
    // Scroll only the message list (scrollIntoView would also scroll the app frame).
    const el = listRef.current;
    if (!el) return;
    // Berhenti di awal giliran user terakhir, supaya foto yang ditangkap tetap terlihat di atas jawabannya.
    const turn = [...el.querySelectorAll<HTMLElement>("[data-turn]")].pop();
    el.scrollTo({ top: turn ? turn.offsetTop - 16 : el.scrollHeight, behavior: "smooth" });
  }, [messages, userLive, aiLive, listening]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      if (autostop.current) clearTimeout(autostop.current);
    },
    [],
  );

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const push = (m: Omit<Msg, "id">) => setMessages((list) => [...list, { id: nextId(), ...m }]);

  const respond = (flowItem: Flow) => {
    const item = { ...flowItem, a: local(flowItem.a) };
    setAiLive(true);
    later(() => {
      setAiLive(false);
      if (item.image) {
        push({ role: "ai", kind: "image", tint: item.image });
        later(() => {
          push({ role: "ai", kind: "text", text: item.a });
          autoSay(item.a);
        }, 500);
      } else {
        push({ role: "ai", kind: "text", text: item.a, suggestions: item.followUps });
        autoSay(item.a);
      }
    }, 1300);
  };

  // Voice: show processing dots, then "type out" the transcription.
  const transcribe = (item: Flow) => {
    // Foto dari kacamata muncul dulu, baru teks pertanyaannya diketik
    if (item.photo) push({ role: "user", kind: "image", src: item.photo });
    setUserLive("");
    later(() => {
      let i = 0;
      const iv = setInterval(() => {
        i += 1;
        setUserLive(item.q.slice(0, i));
        if (i >= item.q.length) {
          clearInterval(iv);
          later(() => {
            push({ role: "user", kind: "text", text: item.q });
            setUserLive(null);
            respond(item);
          }, 250);
        }
      }, 32);
    }, 800);
  };

  const startVoice = () => {
    if (busy) return;
    listeningRef.current = true;
    setListening(true);
    autostop.current = setTimeout(stopVoice, 2600);
  };

  const stopVoice = () => {
    if (!listeningRef.current) return;
    listeningRef.current = false;
    setListening(false);
    if (autostop.current) {
      clearTimeout(autostop.current);
      autostop.current = null;
    }
    const voice = role ? roleFlows(role) : generalFlows(client);
    const item = voice[stepRef.current % voice.length];
    stepRef.current += 1;
    transcribe(item);
  };

  const sendText = () => {
    const text = input.trim();
    if (!text || busy || listening) return;
    setInput("");
    const i = role ? role.flows.findIndex((f) => f.match.test(text.toLowerCase())) : -1;
    const item = role && i >= 0 ? roleFlows(role)[i] : replyFor(text, client);
    if (item.photo) push({ role: "user", kind: "image", src: item.photo });
    push({ role: "user", kind: "text", text });
    respond(item);
  };

  // Capture shortcuts in the composer: ask the glasses to record/take something.
  const capture = (item: Flow) => {
    if (busy || listening) return;
    transcribe(item);
  };

  const iconBtn =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink/80 ring-1 ring-black/5 transition hover:bg-white/80 disabled:opacity-50 dark:bg-white/10 dark:ring-white/10";

  return (
    <main className="relative isolate flex h-full flex-col overflow-clip bg-[var(--pg)] dark:bg-[#050d26]">
      {/* Latar sama dengan halaman device (MooxBackground), warnanya ikut tema klien */}
      <MooxBackground />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-5 pb-2 pt-12">
        <BackButton fallback={role ? `/role/${role.slug}` : "/moox/device"} />
        <h1 className={`min-w-0 px-2 text-center font-semibold leading-tight text-ink ${role ? "text-[15px]" : "text-[17px]"}`}>{role?.ai ?? "Ask MOO"}</h1>
        <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Nyalakan suara" : "Bisukan suara"}
          className={`flex h-11 w-11 items-center justify-center rounded-full shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] transition active:scale-95 ${
            muted ? "bg-white text-ink/40 dark:bg-white/10" : speaking ? "bg-[var(--acc)] text-white" : "bg-white text-ink dark:bg-white/10"
          }`}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : speaking ? <SpeakingBars light /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          aria-label="Chat history"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_20px_-10px_rgba(28,43,75,0.25)] dark:bg-white/10"
        >
          <HistoryIcon className="h-5 w-5" />
        </button>
        </div>
      </header>

      {/* Body */}
      {hasChat ? (
        <div ref={listRef} className="no-scrollbar relative z-10 min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((m, idx) => {
            const isUser = m.role === "user";
            // Show the orb avatar on the first AI bubble of each run.
            const showAvatar = !isUser && messages[idx - 1]?.role !== "ai";
            return (
              <div key={m.id} data-turn={isUser && messages[idx - 1]?.role !== "user" ? "" : undefined}>
              <div className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
                {!isUser && (
                  <span className="w-7 shrink-0">{showAvatar && <Orb size={28} />}</span>
                )}
                {m.kind === "image" ? (
                  <div
                    className={`h-44 w-44 overflow-hidden rounded-3xl shadow-md ring-1 ring-white/70 ${
                      isUser ? "rounded-br-lg" : "rounded-bl-lg"
                    }`}
                  >
                    {m.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.src} alt={isUser ? "Foto dari kacamata" : "Hasil foto"} className="h-full w-full object-cover" />
                    ) : (
                      <div className={`h-full w-full bg-gradient-to-br ${m.tint}`} />
                    )}
                  </div>
                ) : (
                  <div
                    className={`text-[15px] leading-snug whitespace-pre-line ${
                      isUser
                        ? "max-w-[78%] rounded-3xl rounded-br-lg bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] px-4 py-3 text-white shadow-[0_8px_20px_-10px_rgb(var(--acc-rgb)_/_0.7)]"
                        : "max-w-[88%] px-1 py-1 text-ink"
                    }`}
                  >
                    {m.text}
                  </div>
                )}
              </div>
              {!isUser && m.suggestions && m.suggestions.length > 0 && idx === messages.length - 1 && !busy && (
                <div className="ml-9 mt-2">
                  {/* aksi jawaban */}
                  {speaking === m.text && (
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--acc)]">
                      <SpeakingBars />
                      Membacakan jawaban
                      <button
                        type="button"
                        aria-label="Hentikan suara"
                        onClick={() => {
                          stopSpeaking();
                          setSpeaking(null);
                        }}
                        className="ml-1 rounded-full p-0.5 transition hover:bg-black/5 active:scale-90"
                      >
                        <VolumeX className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <div className="flex items-center gap-4 px-1 text-ink/45">
                    <button type="button" aria-label="Salin" onClick={() => navigator.clipboard?.writeText(m.text ?? "")} className="transition hover:text-ink active:scale-90">
                      <Copy className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </button>
                    <button type="button" aria-label="Suka" className="transition hover:text-ink active:scale-90">
                      <ThumbsUp className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </button>
                    <button type="button" aria-label="Tidak suka" className="transition hover:text-ink active:scale-90">
                      <ThumbsDown className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </button>
                    <button type="button" aria-label="Bagikan" className="transition hover:text-ink active:scale-90">
                      <Share2 className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </button>
                    <button
                      type="button"
                      aria-label={speaking === m.text ? "Hentikan suara" : "Bacakan"}
                      onClick={() => {
                        if (speaking === m.text) {
                          stopSpeaking();
                          setSpeaking(null);
                        } else say(m.text ?? "");
                      }}
                      className={`transition hover:text-ink active:scale-90 ${speaking === m.text ? "text-[var(--acc)] animate-pulse" : ""}`}
                    >
                      <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.7} />
                    </button>
                  </div>
                  {/* pertanyaan lanjutan */}
                  <div className="mt-3 flex flex-col">
                    {m.suggestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          const f = [...(role ? roleFlows(role) : []), ...ALL_FOLLOWUPS()].find((x) => x.q === q);
                          if (f) transcribe(f);
                        }}
                        className="flex items-start gap-3 rounded-xl px-1 py-2 text-left text-[14px] text-ink/60 transition hover:text-ink active:scale-[0.99]"
                      >
                        <CornerDownRight className="mt-0.5 h-4 w-4 shrink-0 text-ink/35" strokeWidth={1.7} />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              </div>
            );
          })}

          {/* live user transcription */}
          {userLive !== null && (
            <div className="flex justify-end" data-turn={messages[messages.length - 1]?.role !== "user" ? "" : undefined}>
              <div className="max-w-[78%] rounded-3xl rounded-br-lg bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] px-4 py-3 text-[15px] leading-snug text-white">
                {userLive === "" ? <Dots light /> : userLive}
              </div>
            </div>
          )}

          {/* AI typing */}
          {aiLive && (
            <div className="flex items-end gap-2">
              <Orb size={28} active />
              <div className="px-1 py-2">
                <Dots />
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="relative z-10 flex flex-1 flex-col px-4">
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Orb size={176} active={listening} client={client} />
            <p className="mt-8 text-[18px] font-medium text-ink/45">Hello, Arrad</p>
            <h2 className="mt-1 text-[24px] font-semibold tracking-tight text-ink">How can I help you?</h2>
            {role && <p className="mt-2 max-w-[280px] text-[13px] leading-snug text-ink/60">{role.name}. {role.desc}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3 pb-3 pt-8">
            {scenario.cards.map(({ icon: Icon, title, body, flow: f }) => (
              <SuggestionCard
                key={title}
                icon={<Icon className="h-5 w-5 text-[var(--acc)]" />}
                iconBg="bg-[var(--tint)] dark:bg-[var(--acc)]/20"
                title={title}
                body={body}
                disabled={busy || listening}
                onClick={() => transcribe(f)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      <div className="relative z-10 px-4 pb-8 pt-1">
        <div className="rounded-[30px] bg-white/55 p-2 shadow-[0_12px_40px_-16px_rgba(28,43,75,0.25)] ring-1 ring-white/80 backdrop-blur-xl dark:bg-white/[0.05] dark:ring-white/10">
          {/* Device status row */}
          <div className="flex items-center gap-2 px-3 pb-2 pt-1.5 text-[12px] text-ink/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/kacamata-axaka.png" alt="" className="h-4 w-auto object-contain" />
            <span>
              <span className="font-semibold text-ink">Axaka</span> connected · 80%
            </span>
          </div>

          {/* Input card */}
          <div className="rounded-[24px] bg-white/90 p-3 dark:bg-white/[0.06]">
            {listening ? (
              <div className="flex h-12 items-center gap-3 px-1">
                <Equalizer />
                <span className="text-[15px] font-medium text-ink/70">Listening…</span>
              </div>
            ) : (
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendText()}
                placeholder={busy ? "MOO is thinking…" : "Ask anything about your glasses..."}
                aria-label="Message"
                className="h-12 w-full bg-transparent px-1 text-[15px] text-ink outline-none placeholder:text-ink/40"
              />
            )}

            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => capture(videoFlow)} disabled={busy || listening} aria-label="Record video" className={iconBtn}>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-red-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  </span>
                </button>
                <button type="button" onClick={() => capture(generalFlows(client)[2])} disabled={busy || listening} aria-label="Take a photo" className={iconBtn}>
                  <Camera className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => capture(audioFlow)} disabled={busy || listening} aria-label="Record audio" className={iconBtn}>
                  <Mic className="h-5 w-5" />
                </button>
              </div>

              {/* Send when there's text, otherwise talk to MOO by voice */}
              {input.trim() ? (
                <button
                  type="button"
                  onClick={sendText}
                  disabled={busy || listening}
                  aria-label="Send"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition active:scale-95 disabled:opacity-40 disabled:shadow-none"
                >
                  <SendHorizontal className="h-5 w-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={listening ? stopVoice : startVoice}
                  disabled={busy}
                  aria-label={listening ? "Stop listening" : "Talk to MOO"}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--acc)] to-[var(--acc2)] text-white shadow-[0_8px_20px_-8px_rgb(var(--acc-rgb)_/_0.8)] transition active:scale-95 disabled:opacity-40 disabled:shadow-none"
                >
                  {listening ? <Square className="h-4 w-4 fill-current" /> : <AudioLines className="h-5 w-5" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <HistoryDrawer
        history={scenario.history}
        open={historyOpen}
        current={demo}
        onClose={() => setHistoryOpen(false)}
        onSelect={(d) => {
          setHistoryOpen(false);
          router.push(`${base}?demo=${d}`);
        }}
        onNewChat={() => {
          setHistoryOpen(false);
          timers.current.forEach(clearTimeout);
          stopSpeaking();
          setSpeaking(null);
          setMessages([]);
          setUserLive(null);
          setAiLive(false);
          setInput("");
          if (demo) router.push(base);
        }}
      />
    </main>
  );
}

export default function MooxAIPage() {
  return (
    <Suspense fallback={<main className="h-full bg-[var(--pg)] dark:bg-[#050d26]" />}>
      <MooxAIChat />
    </Suspense>
  );
}

function Dots({ light = false }: { light?: boolean }) {
  const color = light ? "bg-white/80" : "bg-ink/40";
  return (
    <span className="flex items-center gap-1">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className={`h-2 w-2 animate-bounce rounded-full ${color}`}
          style={{ animationDelay: `-${d}ms` }}
        />
      ))}
    </span>
  );
}

/** Bar kecil bergerak saat audio jawaban sedang diputar */
function SpeakingBars({ light = false }: { light?: boolean }) {
  return (
    <span className="flex h-4 items-center gap-[3px]" aria-hidden>
      {[0, 160, 320, 80].map((d, i) => (
        <span
          key={i}
          className={`h-4 w-[3px] animate-wave rounded-full ${light ? "bg-white" : "bg-[var(--acc)]"}`}
          style={{ animationDelay: `-${d}ms` }}
        />
      ))}
    </span>
  );
}

function Equalizer() {
  return (
    <span className="flex h-6 items-center gap-1">
      {[0, 120, 240, 80, 200].map((d, i) => (
        <span
          key={i}
          className="h-6 w-1 animate-wave rounded-full bg-gradient-to-b from-[var(--acc)] to-[var(--acc2)]"
          style={{ animationDelay: `-${d}ms` }}
        />
      ))}
    </span>
  );
}
