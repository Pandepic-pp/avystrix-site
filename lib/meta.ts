import type { Metadata } from "next";
import { SITE } from "./site";

/** Title, description, canonical link and social preview for one page. */
export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url: path,
      images: [{
        url: "/img/social-preview-logo.jpg",
        width: 1200,
        height: 630,
        alt: "The Avystrix owl logo beside an ocean wave in front of an orange sunset",
      }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/img/social-preview-logo.jpg"] },
  };
}
