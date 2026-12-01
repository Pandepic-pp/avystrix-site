import type { MetadataRoute } from "next";
import { SERVICES, SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/about/", "/privacy/", ...SERVICES.map((s) => `/services/${s.slug}/`)];
  return paths.map((path) => ({ url: `${SITE.url}${path}` }));
}
