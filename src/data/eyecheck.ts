export type EyeData = {
  sphere: string;
  cylinder: string;
  axis: string;
  va: string; // visual acuity
};

export type EyeCheck = {
  id: string;
  bookingId: string;
  date: string; // yyyy-mm-dd
  storeId: string;
  od: EyeData; // right eye
  os: EyeData; // left eye
  pd: string;  // pupillary distance (mm)
  add?: string; // addition (for reading glasses)
  notes: string;
};

export const eyeChecks: EyeCheck[] = [
  {
    id: "EC-20260920-01",
    bookingId: "BK-20260920-02",
    date: "2026-09-20",
    storeId: "bandung",
    od: { sphere: "-2.25", cylinder: "-0.50", axis: "175", va: "6/6" },
    os: { sphere: "-1.75", cylinder: "-0.25", axis: "010", va: "6/6" },
    pd: "63",
    notes: "Vision stable. Recommended to replace lenses every 1–2 years. Avoid prolonged screen exposure without breaks.",
  },
  {
    id: "EC-20260101-01",
    bookingId: "",
    date: "2026-01-01",
    storeId: "jaksel",
    od: { sphere: "-2.00", cylinder: "-0.50", axis: "170", va: "6/9" },
    os: { sphere: "-1.50", cylinder: "-0.25", axis: "005", va: "6/6" },
    pd: "63",
    notes: "Slight increase in right eye myopia from last visit. Follow-up recommended in 6 months.",
  },
];

export function getEyeCheck(id: string): EyeCheck | undefined {
  return eyeChecks.find((e) => e.id === id);
}

export function getEyeCheckByBooking(bookingId: string): EyeCheck | undefined {
  return eyeChecks.find((e) => e.bookingId === bookingId);
}

/** Most recent eye check result, if any. */
export function getLatestEyeCheck(): EyeCheck | undefined {
  return [...eyeChecks].sort((a, b) => b.date.localeCompare(a.date))[0];
}
