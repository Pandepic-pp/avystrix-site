import { SITE } from "@/lib/site";

/** Shows only the contact options that are filled in inside lib/site.ts. */
export default function DirectContact() {
  if (!SITE.email && !SITE.whatsapp) return null;
  return (
    <p className="direct">
      {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
      {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`}>Message us on WhatsApp</a>}
    </p>
  );
}
