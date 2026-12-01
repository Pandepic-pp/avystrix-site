import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta(
  "About | Avystrix",
  "Avystrix is a digital product and growth studio building websites, apps, business software and AI systems.",
  "/about/",
);

export default function About() {
  return (
    <PageShell>
      <article className="wrap prose">
        <p className="eyebrow">About</p>
        <h1>We build beyond the surface.</h1>
        <p className="lead">
          Avystrix is a digital product and growth studio. We build websites, apps, business software and AI
          systems, and help them get found.
        </p>
        <h2>What we believe</h2>
        <h3>Understand the business first</h3>
        <p>Good software starts with how your team and customers really work.</p>
        <h3>Show, then build</h3>
        <p>You should be able to click through an idea before it is built, and see working software along the way.</p>
        <h3>Say what is true</h3>
        <p>We will not promise a search ranking or an AI mention. If a simpler option is better, we should say so.</p>
        <h2>See our work</h2>
        <p>
          This website is the first thing we want you to judge us by. <a href="/#work">Read how it was made</a>.
        </p>
        <p><a className="button primary" href="/#contact">Start a project</a></p>
      </article>
    </PageShell>
  );
}
