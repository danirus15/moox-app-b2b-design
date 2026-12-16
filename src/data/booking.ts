export type Store = {
  id: string;
  name: string;
  city: string;
  address: string;
};

export const stores: Store[] = [
  { id: "jaksel", name: "Kacamatamoo Jakarta Selatan", city: "Jakarta Selatan", address: "Jl. Senopati No. 12, Kebayoran Baru" },
  { id: "jakpus", name: "Kacamatamoo Grand Indonesia", city: "Jakarta Pusat", address: "Grand Indonesia Lt. 3, Thamrin" },
  { id: "bandung", name: "Kacamatamoo Bandung", city: "Bandung", address: "Jl. Riau No. 45, Bandung" },
  { id: "surabaya", name: "Kacamatamoo Surabaya", city: "Surabaya", address: "Tunjungan Plaza Lt. 2, Surabaya" },
  { id: "yogya", name: "Kacamatamoo Yogyakarta", city: "Yogyakarta", address: "Jl. Malioboro No. 88, Yogyakarta" },
  { id: "semarang", name: "Kacamatamoo Semarang", city: "Semarang", address: "Paragon Mall Lt. 1, Semarang" },
  { id: "medan", name: "Kacamatamoo Medan", city: "Medan", address: "Sun Plaza Lt. 2, Medan" },
  { id: "bali", name: "Kacamatamoo Bali", city: "Denpasar", address: "Jl. Sunset Road No. 5, Kuta" },
];

export type BookingStatus = "Scheduled" | "Completed" | "Cancelled";

export type Booking = {
  id: string;
  storeId: string;
  date: string; // yyyy-mm-dd
  status: BookingStatus;
};

export const bookings: Booking[] = [
  { id: "BK-20261024-03", storeId: "bandung", date: "2026-10-24", status: "Scheduled" },
  { id: "BK-20261015-01", storeId: "jaksel", date: "2026-10-15", status: "Scheduled" },
  { id: "BK-20260920-02", storeId: "bandung", date: "2026-09-20", status: "Completed" },
];

export const statusStyle: Record<BookingStatus, string> = {
  Scheduled: "bg-[#029BA7]/10 text-[#029BA7]",
  Completed: "bg-[#17a93a]/10 text-[#17a93a]",
  Cancelled: "bg-[#e03030]/10 text-[#e03030]",
};

export function getStore(id: string | undefined): Store | undefined {
  return stores.find((s) => s.id === id);
}

export function getBooking(id: string): Booking | undefined {
  return bookings.find((b) => b.id === id);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10-24" → "24 Oct 2026" */
export function formatShortDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Earliest scheduled booking from today onward (local date), if any. */
export function getUpcomingBooking(today: Date = new Date()): Booking | undefined {
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayIso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  return bookings
    .filter((b) => b.status === "Scheduled" && b.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}
