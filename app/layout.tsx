import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import Effects from "@/components/Effects";
import { SITE } from "@/lib/site";

// Search engines are told to stay away until the site is built with
// NEXT_PUBLIC_ALLOW_INDEXING=true. See README.md.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  robots: { index: allowIndexing, follow: allowIndexing },
};

export const viewport: Viewport = { themeColor: "#031A29" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Effects />
      </body>
    </html>
  );
}
