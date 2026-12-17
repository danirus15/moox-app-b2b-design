import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FeatureScreen from "@/components/FeatureScreen";
import { getFeature, getRole, getRoles } from "@/data/roles";
import { getKlien } from "@/lib/klien";

type Props = PageProps<"/[klien]/role/[role]/[fitur]">;

async function load(params: Props["params"]) {
  const { klien, role, fitur } = await params;
  const k = getKlien(klien);
  const r = k && getRole(k.client, role);
  return { role: r, feature: getFeature(r, fitur) };
}

export function generateStaticParams({ params }: { params: { klien: string; role: string } }) {
  const klien = getKlien(params.klien);
  const role = klien && getRoles(klien.client).find((r) => r.slug === params.role);
  return role ? role.features.map((f) => ({ fitur: f.slug })) : [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { feature } = await load(params);
  return { title: `${feature?.name ?? "Skenario"} — MOO` };
}

export default async function FeaturePage({ params }: Props) {
  const { role, feature } = await load(params);
  if (!role || !feature) notFound();
  return <FeatureScreen roleSlug={role.slug} roleName={role.name} ai={role.ai} feature={feature} />;
}
