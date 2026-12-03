import { NAV, SERVICES, SITE } from "@/lib/site";
import DirectContact from "./DirectContact";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand"><Logo variant="footer" /></p>
          <p>{SITE.description}</p>
          <DirectContact />
        </div>
        <nav aria-label="Services">
          <h2>Services</h2>
          {SERVICES.map((s) => <a key={s.slug} href={`/services/${s.slug}/`}>{s.title}</a>)}
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          {NAV.filter((item) => item.label !== "Services").map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
          <a href="/#contact">Contact</a>
          <a href="/privacy/">Privacy</a>
        </nav>
      </div>
      <p className="wrap footer-line">Built from scratch, waves and all.</p>
    </footer>
  );
}
