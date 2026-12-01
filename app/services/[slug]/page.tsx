import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { pageMeta } from "@/lib/meta";
import { PROCESS, SERVICES } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return {};
  return pageMeta(`${service.metaTitle} | Avystrix`, service.metaDescription, `/services/${slug}/`);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) notFound();

  return (
    <PageShell>
      <section className="wrap page-hero">
        <div>
          <p className="eyebrow">{service.includes}</p>
          <h1>{service.title}</h1>
          <p className="lead">{service.line}</p>
          <p>{service.intro}</p>
          <p><a className="button primary" href="/#contact">Start a project</a></p>
        </div>
        <img src={service.image} alt={service.alt} width={760} height={760} />
      </section>

      <section className="wrap block" aria-labelledby="offer-title">
        <h2 id="offer-title">What this includes</h2>
        <ul className="offerings">
          {service.offerings.map((item) => (
            <li key={item.name}><h3>{item.name}</h3><p>{item.text}</p></li>
          ))}
        </ul>
      </section>

      <section className="wrap block route" aria-labelledby="process-title">
        <h2 id="process-title">How we work</h2>
        <ol className="buoys">
          {PROCESS.map((step) => (
            <li key={step.name}><h3>{step.name}</h3><p>{step.line}</p></li>
          ))}
        </ol>
      </section>

      <section className="wrap block" aria-labelledby="questions-title">
        <h2 id="questions-title">Common questions</h2>
        <div className="questions">
          {service.questions.map((item) => (
            <div key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>
          ))}
        </div>
      </section>

      <section className="wrap block" aria-labelledby="other-title">
        <h2 id="other-title">Other services</h2>
        <ul className="others">
          {SERVICES.filter((s) => s.slug !== slug).map((s) => (
            <li key={s.slug}>
              <a href={`/services/${s.slug}/`}><strong>{s.title}</strong><span>{s.includes}</span></a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
