// Proxies kacamatamoo.com through our own origin so it can be embedded in an
// iframe. The live site sends `X-Frame-Options: SAMEORIGIN` +
// `CSP frame-ancestors 'self'`, which blocks cross-origin framing — serving the
// HTML from our origin (without those headers) satisfies the "same origin" rule.

export const dynamic = "force-dynamic";

const TARGET = "https://kacamatamoo.com/";

/** Only product slugs are allowed, so the proxy can't be pointed anywhere else. */
const PRODUCT_SLUG = /^[a-z0-9-]{1,80}$/;

export async function GET(request: Request) {
  const product = new URL(request.url).searchParams.get("product");
  const url = product && PRODUCT_SLUG.test(product) ? `${TARGET}products/${product}` : TARGET;

  let html: string;
  try {
    const upstream = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });
    html = await upstream.text();
  } catch {
    return new Response(
      `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;text-align:center;padding:48px">Unable to load the shop right now.</body>`,
      { status: 502, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }

  // Resolve the site's relative/root-relative URLs against the real domain so
  // assets load from the Webflow CDN; open link clicks in a new tab (the real
  // store still blocks cross-origin framing for its inner pages).
  const base = `<base href="${TARGET}" target="_blank">`;
  html = /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, (m) => `${m}${base}`)
    : `${base}${html}`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
