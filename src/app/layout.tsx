import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { connection } from "next/server";
import { HashScroll, SubmitPulse } from "@/components/flash";
import { OfflineBridge } from "@/components/offline";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const dynamic = "force-dynamic";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const DESCRIPTION = "Le hub des communautés tech de l'Institut français du Togo.";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: "Hubi", template: "%s · Hubi" },
  description: DESCRIPTION,
  applicationName: "Hubi",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  appleWebApp: { capable: true, title: "Hubi", statusBarStyle: "default" },
  openGraph: {
    title: "Hubi",
    description: DESCRIPTION,
    url: "/",
    siteName: "Hubi",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Hubi, le hub des communautés tech de l'Institut français du Togo",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hubi",
    description: DESCRIPTION,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f6dbf",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return (
    <html lang="fr" className={poppins.className}>
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <OfflineBridge />
        <SubmitPulse />
        <HashScroll />
        {children}
      </body>
    </html>
  );
}
