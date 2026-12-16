import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop — Kacamatamoo",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { product } = await searchParams;
  const slug = typeof product === "string" && /^[a-z0-9-]{1,80}$/.test(product) ? product : null;

  return (
    <main className="h-full w-full bg-white">
      <iframe
        key={slug ?? "home"}
        src={slug ? `/shop-proxy?product=${slug}` : "/shop-proxy"}
        title="Kacamatamoo Shop"
        className="h-full w-full border-0"
        allow="clipboard-write; payment; geolocation"
      />
    </main>
  );
}
