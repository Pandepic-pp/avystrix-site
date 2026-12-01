import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import DirectContact from "@/components/DirectContact";
import { pageMeta } from "@/lib/meta";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta("Privacy | Avystrix", "What this website does with your information.", "/privacy/");

// Update this page whenever the form, analytics or any outside service changes.
const formIsLive = Boolean(process.env.NEXT_PUBLIC_CONTACT_ENDPOINT);

export default function Privacy() {
  return (
    <PageShell>
      <article className="wrap prose">
        <p className="eyebrow">Last updated: December 2026</p>
        <h1>Privacy</h1>
        <p className="lead">This page explains what this website does with your information.</p>

        <h2>Contact form</h2>
        {formIsLive ? (
          <p>
            When you send the form, we receive your name, email address, the services you pick, your budget if
            you add it, and your message. We use these details to reply to your enquiry.
          </p>
        ) : (
          <p>
            The form is in test mode. What you type is not sent to us and is not saved. We will update this page
            before the form starts sending messages.
          </p>
        )}

        <h2>Analytics and cookies</h2>
        <p>This website has no analytics or advertising trackers, and its code does not set cookies.</p>

        <h2>Saved on your device</h2>
        <p>
          If you use Calm mode, your browser remembers that choice on your device. It is not sent to us. You can
          remove it by clearing this site&apos;s data in your browser.
        </p>

        <h2>Server records</h2>
        <p>
          The server that delivers this website may keep standard technical records, such as your IP address,
          browser type, the pages requested and the time. These help to run and protect the site.
        </p>

        <h2>Your questions</h2>
        {SITE.email || SITE.whatsapp ? (
          <>
            <p>To ask about your information, or to ask us to delete it, contact us.</p>
            <DirectContact />
          </>
        ) : (
          <p>We will add a contact address here before this website starts collecting enquiries.</p>
        )}
      </article>
    </PageShell>
  );
}
