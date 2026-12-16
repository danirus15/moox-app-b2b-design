export type Status = "Completed" | "Shipped" | "Processing" | "Cancelled";
export type PurchaseType = "online" | "offline";

export type Purchase = {
  id: string;
  type: PurchaseType;
  name: string;
  variant: string;
  date: string;
  status: Status;
  qty: number;
  price: string;
  img: string;
  paymentMethod: string;
  // online only
  courier?: string;
  tracking?: string;
  // linked eye check (for lens purchases)
  eyeCheckId?: string;
};

export const purchases: Purchase[] = [
  {
    id: "INV-20260610-233",
    type: "online",
    name: "MOO Axaka",
    variant: "Audio Glasses · Black",
    date: "10 June 2026",
    status: "Shipped",
    qty: 1,
    price: "Rp 2.199.000",
    img: "/img/kacamata-axaka.png",
    paymentMethod: "BCA Virtual Account",
    courier: "JNE · REG",
    tracking: "JNE0021844765",
  },
  {
    id: "INV-20260512-018",
    type: "offline",
    name: "MOO Axela",
    variant: "Smart Glasses · Black",
    date: "12 May 2026",
    status: "Completed",
    qty: 1,
    price: "Rp 2.499.000",
    img: "/img/kacamata-axela.png",
    paymentMethod: "Debit Card (In-store)",
  },
  {
    id: "INV-20260408-204",
    type: "online",
    name: "Anti-Radiation Lens",
    variant: "Blue Light · −1.25",
    date: "8 April 2026",
    status: "Completed",
    qty: 2,
    price: "Rp 700.000",
    img: "/img/glasses.svg",
    paymentMethod: "GoPay",
    courier: "SiCepat · BEST",
    tracking: "SCP88120043219",
    eyeCheckId: "EC-20260101-01",
  },
  {
    id: "INV-20260321-091",
    type: "online",
    name: "MOO Akasa",
    variant: "Frame · Clear",
    date: "21 March 2026",
    status: "Processing",
    qty: 1,
    price: "Rp 1.200.000",
    img: "/img/kacamata-axela.png",
    paymentMethod: "Mandiri Virtual Account",
    courier: "AnterAja · Regular",
    tracking: "-",
  },
  {
    id: "INV-20260228-077",
    type: "online",
    name: "Strap & Hard Case",
    variant: "Accessory · Navy",
    date: "28 February 2026",
    status: "Cancelled",
    qty: 1,
    price: "Rp 250.000",
    img: "/img/glasses.svg",
    paymentMethod: "ShopeePay",
    courier: "J&T · EZ",
    tracking: "-",
  },
  {
    id: "INV-20260115-052",
    type: "offline",
    name: "Kacamatamoo Care Kit",
    variant: "Cleaner + Pouch",
    date: "15 January 2026",
    status: "Completed",
    qty: 1,
    price: "Rp 150.000",
    img: "/img/glasses.svg",
    paymentMethod: "Cash (In-store)",
  },
];

export const statusStyle: Record<Status, string> = {
  Completed: "bg-[#17a93a]/10 text-[#17a93a]",
  Shipped: "bg-[#029BA7]/10 text-[#029BA7]",
  Processing: "bg-[#FF6200]/10 text-[#FF6200]",
  Cancelled: "bg-[#e03030]/10 text-[#e03030]",
};

export const typeLabel: Record<PurchaseType, string> = {
  online: "Online",
  offline: "In-store",
};

export const typeStyle: Record<PurchaseType, string> = {
  online: "bg-[#029BA7]/10 text-[#029BA7]",
  offline: "bg-ink/10 text-ink/55",
};

export function getPurchase(id: string): Purchase | undefined {
  return purchases.find((p) => p.id === id);
}
