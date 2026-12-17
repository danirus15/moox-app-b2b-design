import { notFound } from "next/navigation";
import { getRole, getRoles } from "@/data/roles";
import { getKlien } from "@/lib/klien";

export function generateStaticParams({ params }: { params: { klien: string } }) {
  const klien = getKlien(params.klien);
  return klien ? getRoles(klien.client).map((r) => ({ role: r.slug })) : [];
}

export default async function RoleLayout({ children, params }: LayoutProps<"/[klien]/role/[role]">) {
  const { klien, role } = await params;
  const k = getKlien(klien);
  if (!k || !getRole(k.client, role)) notFound();
  return children;
}
