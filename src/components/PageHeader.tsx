import BackButton from "@/components/BackButton";

/** Sub-page header: round back button on the left, title centered. */
export default function PageHeader({ title, fallback }: { title: string; fallback?: string }) {
  return (
    <header className="relative flex min-h-11 items-center justify-center">
      <span className="absolute left-0">
        <BackButton fallback={fallback} />
      </span>
      <h1 className="max-w-[70%] truncate text-[17px] font-semibold text-ink">{title}</h1>
    </header>
  );
}
