export function siteUrl() {
  const raw = process.env.HUBI_PUBLIC_URL?.trim() || "https://hubi-ift.vercel.app";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return new URL("https://hubi-ift.vercel.app");
    return url;
  } catch {
    return new URL("https://hubi-ift.vercel.app");
  }
}
