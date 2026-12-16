"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useKlienSlug } from "@/lib/client";
import { withKlien } from "@/lib/klien";

/** next/link yang menjaga awalan klien: href="/moox/ai" menjadi "/ekspedisi/moox/ai". */
export default function KlienLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={withKlien(useKlienSlug(), href)} {...props} />;
}
