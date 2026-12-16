/** Signed-in member profile. TODO: from API. */
export const MEMBER = {
  name: "Arrad Fajri",
  /** Member number encoded in the loyalty card barcode (scanned at the cashier). */
  memberId: "880123456789",
  /** ISO date. Set once at registration; members can't change it themselves. */
  birthDate: "1995-11-14",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const birthMonth = () => Number(MEMBER.birthDate.slice(5, 7)) - 1;

/** True during the member's birthday month (when the birthday voucher is active). */
export function isBirthdayMonth(today: Date = new Date()): boolean {
  return today.getMonth() === birthMonth();
}

/** Last day of this year's birthday month, e.g. "30 Nov 2026". */
export function birthdayVoucherEnd(today: Date = new Date()): string {
  const m = birthMonth();
  const last = new Date(today.getFullYear(), m + 1, 0);
  return `${last.getDate()} ${MONTHS[m]} ${last.getFullYear()}`;
}

/** "14 November 1995" */
export function formatBirthDate(iso: string = MEMBER.birthDate): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${LONG_MONTHS[m - 1]} ${y}`;
}

/** "880123456789" → "8801 2345 6789" */
export function formatMemberId(id: string = MEMBER.memberId): string {
  return id.replace(/(\d{4})(?=\d)/g, "$1 ");
}
