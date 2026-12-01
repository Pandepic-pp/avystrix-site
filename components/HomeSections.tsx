import { PROCESS, SERVICES } from "@/lib/site";
import ContactForm from "./ContactForm";
import DirectContact from "./DirectContact";

// Leave unset for the mock form. Set it at build time to send to a real endpoint.
const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;

export default function HomeSections() {
  return (
    <>
      <section className="section reef" id="services" aria-labelledby="services-title">
        <div className="wrap">
          <p className="eyebrow">Services</p>
          <h2 id="services-title">Everything your business needs, from shore to seabed.</h2>
          <ul className="cards">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                {/* data-jelly: the card bends with scroll speed */}
                <a className="card" href={`/services/${service.slug}/`} data-jelly>
                  <img src={service.image} alt={service.alt} width={760} height={760} loading="lazy" />
                  <span className="card-body">
                    <h3>{service.title}</h3>
                    <span className="card-line">{service.line}</span>
                    <span className="card-includes">{service.includes}</span>
                    <span className="card-more" aria-hidden="true">Explore</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section proof" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <p className="eyebrow">Case study: this website</p>
          <h2 id="work-title">Don&apos;t take our word for it. You&apos;re using our work.</h2>
          <div className="proof-grid">
            <figure>
              <img src="/img/hero-desktop.webp" alt="The wave at the top of this website" width={1536} height={1024} loading="lazy" />
              <figcaption>The wave you can push at the top of this page.</figcaption>
            </figure>
            <dl>
              <dt>The problem</dt>
              <dd>An agency site should be fun to use, and still work on devices that struggle with heavy effects.</dd>
              <dt>What we built</dt>
              <dd>A wave made of particles that scatter and spring back, and a letter you can dive through.</dd>
              <dt>How it adapts</dt>
              <dd>Capable devices get particles. Slower ones get a lighter version. Reduced motion and Calm mode show still images.</dd>
            </dl>
          </div>
          <ul className="facts">
            <li><strong>90,000</strong><span>particles on desktop</span></li>
            <li><strong>40,000</strong><span>particles on touch screens</span></li>
            <li><strong>Under 170 KB</strong><span>for each hero image</span></li>
          </ul>
        </div>
      </section>

      <section className="section route" id="route" aria-labelledby="route-title">
        <div className="wrap">
          <p className="eyebrow">How we work</p>
          <h2 id="route-title">Here&apos;s how we get you there.</h2>
          <ol className="buoys">
            {PROCESS.map((step) => (
              <li key={step.name}>
                <h3>{step.name}</h3>
                <p>{step.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shore" id="contact" aria-labelledby="contact-title">
        <img className="shore-image" src="/img/shore.webp" alt="" width={1536} height={1024} loading="lazy" />
        <div className="wrap">
          <div className="shore-content">
            <h2 id="contact-title">Got something to build?</h2>
            <p>Tell us where you want to go.</p>
            <ContactForm endpoint={CONTACT_ENDPOINT} />
            <DirectContact />
          </div>
        </div>
      </section>
    </>
  );
}
