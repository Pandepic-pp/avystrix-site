import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Avystrix: Web, App, ERP and AI Development Studio",
  description:
    "Websites, apps, business software and AI systems, plus the SEO, GEO and marketing that get them found.",
  // Prototype only. Remove this before the real launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#031A29" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
