import type { Metadata } from "next";
import Experience from "@/components/Experience";
import HomeSections from "@/components/HomeSections";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import DepthMeter from "@/components/DepthMeter";
import { pageMeta } from "@/lib/meta";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta("Avystrix: Web, App, ERP and AI Development Studio", SITE.description, "/");

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/img/logo.png`,
  description: SITE.description,
  ...(SITE.email ? { email: SITE.email } : {}),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <SiteHeader />
      <main id="main">
        <Experience />
        <HomeSections />
      </main>
      <SiteFooter />
      <DepthMeter />
    </>
  );
}
