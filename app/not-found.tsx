import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Page not found | Avystrix" };

export default function NotFound() {
  return (
    <PageShell>
      <section className="wrap prose">
        <p className="eyebrow">404</p>
        <h1>This page drifted away.</h1>
        <p className="lead">The link may be old, or the address may have a typing mistake.</p>
        <p><a className="button primary" href="/">Back to the surface</a></p>
      </section>
    </PageShell>
  );
}
