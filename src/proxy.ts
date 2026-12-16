import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();
  const changing = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
  if (changing && pathname.startsWith("/api/") && !pathname.startsWith("/api/webhooks/")) {
    const site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") {
      return NextResponse.json({ error: "Requête refusée." }, { status: 403 });
    }
    if (!site) {
      const origin = request.headers.get("origin");
      if (!origin || origin === "null") {
        return NextResponse.json({ error: "Requête refusée." }, { status: 403 });
      }
    }
  }
  if (pathname === "/agenda.ics") return NextResponse.next();
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Vary", "Cookie");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.svg|favicon-16.png|favicon-32.png|favicon-48.png|apple-touch-icon.png|og.png|icons/|sw.js|manifest.webmanifest).*)"],
};
