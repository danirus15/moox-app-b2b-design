import { redirect } from "next/navigation";

/** /ekspedisi membuka dashboard klien tersebut. */
export default async function KlienHome({ params }: PageProps<"/[klien]">) {
  redirect(`/${(await params).klien}/moox/device`);
}
