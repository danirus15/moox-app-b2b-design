"use client";

import { Fragment } from "react";
import Link from "@/components/KlienLink";
import { blueCard } from "@/components/cardStyles";
import { useParams } from "next/navigation";
import { useKlienRouter } from "@/lib/client";
import { ArrowLeftIcon } from "@/components/icons";
import { getPurchase, statusStyle, type Status } from "../data";
import { getEyeCheck } from "@/data/eyecheck";
import { formatDate } from "@/data/booking";

const RECIPIENT = {
  name: "Arrad Fajri",
  phone: "0812-3456-7890",
  address:
    "Jl. Melati No. 10, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12160",
};

const steps = [
  { key: "ordered", label: "Order Placed" },
  { key: "processed", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "done", label: "Completed" },
];

function stepIndexFor(status: Status): number {
  switch (status) {
    case "Processing":
      return 1;
    case "Shipped":
      return 2;
    case "Completed":
      return 3;
    default:
      return -1; // Cancelled
  }
}

/** One card; each section separated by a line (same as Booking Detail). */
function SectionsCard({ children }: { children: React.ReactNode[] }) {
  const items = children.filter(Boolean);
  return (
    <section className={`${blueCard} p-5`}>
      {items.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <div className="my-5 h-px bg-[#2a78d8]/25 dark:bg-[#01D3E6]/25" />}
          {c}
        </Fragment>
      ))}
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="shrink-0 text-sm text-ink/55">{label}</span>
      <span className="text-right text-sm font-medium text-ink/80">{value}</span>
    </div>
  );
}

function EyeCheckCard({ eyeCheck }: { eyeCheck: NonNullable<ReturnType<typeof getEyeCheck>> }) {
  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ink/45">Eye Check Used</h2>
        <Link
          href={`/profile/eye-check/${eyeCheck.id}`}
          className="text-xs font-semibold text-[var(--acc)]"
        >
          View Detail
        </Link>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--acc)]/20">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-[var(--acc)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{formatDate(eyeCheck.date)}</p>
          <p className="mt-0.5 text-xs text-ink/50">
            OD {eyeCheck.od.sphere} / OS {eyeCheck.os.sphere} · PD {eyeCheck.pd} mm
          </p>
        </div>
      </div>
    </section>
  );
}

function OrderInfo({ id, date }: { id: string; date: string }) {
  return (
    <section>
      <h2 className="text-sm font-bold text-ink/45">Order Info</h2>
      <div className="mt-2">
        <InfoRow label="Invoice No." value={id} />
        <InfoRow label="Date" value={date} />
      </div>
    </section>
  );
}

function Product({
  img,
  name,
  variant,
  qty,
  price,
}: {
  img: string;
  name: string;
  variant: string;
  qty: number;
  price: string;
}) {
  return (
    <section>
      <h2 className="text-sm font-bold text-ink/45">Product</h2>
      <div className="mt-3 flex gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white dark:bg-white/10">
          <img src={img} alt="" className="h-12 w-auto object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-ink">{name}</p>
          <p className="truncate text-sm text-ink/55">{variant}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs text-ink/45">x{qty}</span>
            <span className="text-sm font-bold text-ink">{price}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Payment({
  method,
  qty,
  price,
}: {
  method: string;
  qty: number;
  price: string;
}) {
  return (
    <section>
      <h2 className="text-sm font-bold text-ink/45">Payment Details</h2>
      <div className="mt-2">
        <InfoRow label="Payment Method" value={method} />
        <InfoRow label={`Subtotal (${qty} item${qty > 1 ? "s" : ""})`} value={price} />
        <InfoRow label="Shipping" value="Free" />
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-[#2a78d8]/20 dark:border-[#01D3E6]/20 pt-3">
        <span className="text-sm font-bold text-ink">Total</span>
        <span className="text-lg font-bold text-ink">{price}</span>
      </div>
    </section>
  );
}

export default function TransactionDetailPage() {
  const router = useKlienRouter();
  const params = useParams<{ id: string }>();
  const purchase = getPurchase(params.id);

  if (!purchase) {
    return (
      <main className="flex min-h-full flex-col items-center justify-center bg-page px-6 text-center">
        <p className="text-md font-semibold text-ink">Transaction not found</p>
        <Link
          href="/profile/transactions"
          className="mt-4 rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] px-6 py-3 text-sm font-semibold text-white shadow-lg"
        >
          Back to History
        </Link>
      </main>
    );
  }

  const online = purchase.type === "online";
  const eyeCheck = purchase.eyeCheckId ? getEyeCheck(purchase.eyeCheckId) : undefined;

  const header = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Back"
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white shadow-sm backdrop-blur-md"
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>
      <h1 className="text-2xl font-semibold text-white">Transaction Detail</h1>
    </div>
  );

  // ── Offline (in-store): purchase info only ──
  if (!online) {
    return (
      <main className="min-h-full bg-brand-header pb-16">
        <div className="space-y-6 px-5 pt-12">
          {header}
          <SectionsCard>
            {[
              <OrderInfo key="order" id={purchase.id} date={purchase.date} />,
              <Product
                key="product"
                img={purchase.img}
                name={purchase.name}
                variant={purchase.variant}
                qty={purchase.qty}
                price={purchase.price}
              />,
              eyeCheck && <EyeCheckCard key="eye" eyeCheck={eyeCheck} />,
              <Payment key="pay" method={purchase.paymentMethod} qty={purchase.qty} price={purchase.price} />,
            ]}
          </SectionsCard>
        </div>
      </main>
    );
  }

  // ── Online: full detail (status + shipping) ──
  const stepIdx = stepIndexFor(purchase.status);
  const cancelled = purchase.status === "Cancelled";

  return (
    <main className="min-h-full bg-brand-header pb-32">
      <div className="space-y-6 px-5 pt-12">
        {header}

        <SectionsCard>
          {[
        <section key="status">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-ink/45">Order Status</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[purchase.status]}`}
            >
              {purchase.status}
            </span>
          </div>

          {cancelled ? (
            <p className="mt-4 rounded-2xl bg-[#e03030]/10 px-4 py-3 text-sm font-medium text-[#e03030]">
              This order was cancelled. Your payment will be refunded to the
              original payment method.
            </p>
          ) : (
            <ol className="mt-5">
              {steps.map((s, i) => {
                const done = i <= stepIdx;
                const last = i === steps.length - 1;
                return (
                  <li key={s.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          done ? "bg-[var(--acc)] text-white" : "bg-ink/15 text-transparent"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      {!last && (
                        <span
                          className={`w-0.5 flex-1 ${i < stepIdx ? "bg-[var(--acc)]" : "bg-ink/15"}`}
                          style={{ minHeight: 22 }}
                        />
                      )}
                    </div>
                    <span
                      className={`pb-5 text-sm ${done ? "font-semibold text-ink" : "text-ink/45"}`}
                    >
                      {s.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>,

        <Product
          key="product"
          img={purchase.img}
          name={purchase.name}
          variant={purchase.variant}
          qty={purchase.qty}
          price={purchase.price}
        />,

        <section key="ship">
          <h2 className="text-sm font-bold text-ink/45">Shipping Info</h2>
          <p className="mt-2 text-sm font-semibold text-ink">
            {RECIPIENT.name} · {RECIPIENT.phone}
          </p>
          <p className="mt-0.5 text-sm text-ink/60">{RECIPIENT.address}</p>
          <div className={"mt-3 border-t pt-3 border-[#2a78d8]/20 dark:border-[#01D3E6]/20"}>
            <InfoRow label="Courier" value={purchase.courier ?? "-"} />
            <InfoRow label="Tracking No." value={purchase.tracking ?? "-"} />
          </div>
        </section>,
        eyeCheck && <EyeCheckCard key="eye" eyeCheck={eyeCheck} />,
        <Payment key="pay" method={purchase.paymentMethod} qty={purchase.qty} price={purchase.price} />,
        <OrderInfo key="order" id={purchase.id} date={purchase.date} />,
          ]}
        </SectionsCard>
      </div>

      {/* sticky action */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[402px] border-t border-line bg-card/95 px-5 py-4 backdrop-blur">
        {purchase.status === "Completed" ? (
          <Link
            href="/shop"
            className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
          >
            Buy Again
          </Link>
        ) : purchase.status === "Shipped" ? (
          <button
            type="button"
            className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[var(--acc)] to-[var(--acc2)] py-4 text-lg font-semibold text-white shadow-lg"
          >
            Track Shipment
          </button>
        ) : (
          <button
            type="button"
            className="flex w-full items-center justify-center rounded-full border border-line bg-card py-4 text-md font-semibold text-ink"
          >
            Contact Support
          </button>
        )}
      </div>
    </main>
  );
}
