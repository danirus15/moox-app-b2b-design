/**
 * Battery indicator using the brand SVGs.
 * - `charging`  → charging icon
 * - no `level` / level ≤ 0 → empty
 * - level ≤ 20 → low
 * - otherwise  → full
 */
export default function Battery({
  level,
  charging,
  className = "h-9 w-auto",
}: {
  level?: number;
  charging?: boolean;
  className?: string;
}) {
  let src = "/img/battery-full.svg";
  if (charging) src = "/img/battery-charge.svg";
  else if (level == null || level <= 0) src = "/img/battery-empty.svg";
  else if (level <= 20) src = "/img/battery-low.svg";

  return <img src={src} alt="" className={className} />;
}
