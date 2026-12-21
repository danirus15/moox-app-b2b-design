import { ClipboardCheck, Factory, HardHat, PackageSearch, ScanBarcode, ScanSearch, Split, Truck, Warehouse, Wrench, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "sorting-staff": Split,
  "warehouse-operator": Warehouse,
  "qc-staff": PackageSearch,
  "outbound-staff": ScanBarcode,
  courier: Truck,
  "warehouse-supervisor": ClipboardCheck,
  "production-operator": Factory,
  "qc-inspector": ScanSearch,
  "maintenance-technician": Wrench,
  "hse-officer": HardHat,
};

export default function RoleIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug];
  return <Icon className={className} strokeWidth={1.8} />;
}
