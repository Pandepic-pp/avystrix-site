// Site details and service content. Edit the words here.
export const SITE = {
  name: "Avystrix",
  url: "https://avystrix.com",
  tagline: "We build beyond the surface.",
  description:
    "Websites, apps, business software and AI systems, plus the SEO, GEO and marketing that get them found.",
  /** Add a real inbox and it appears in the contact section and footer. */
  email: "",
  /** WhatsApp number with country code, digits only, such as 91XXXXXXXXXX. */
  whatsapp: "",
};

export const NAV = [
  { href: "/#work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/about/", label: "About" },
];

export const PROCESS = [
  { name: "Chart", line: "We learn your business and agree on the goal." },
  { name: "Design", line: "You click through it before we build it." },
  { name: "Build", line: "You see working software at regular checkpoints." },
  { name: "Launch", line: "We ship, test and watch closely." },
  { name: "Grow", line: "SEO, GEO, marketing and improvements." },
];

export type Service = {
  slug: string;
  title: string;
  line: string;
  includes: string;
  image: string;
  alt: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  offerings: { name: string; text: string }[];
  questions: { q: string; a: string }[];
};

export const SERVICES: Service[] = [
  {
    slug: "get-found",
    title: "Get found",
    line: "Be the answer people and AI tools find.",
    includes: "Websites, marketing, SEO, GEO",
    image: "/img/card-found.webp",
    alt: "A glowing glass lantern underwater",
    metaTitle: "Websites, SEO, GEO and Marketing",
    metaDescription:
      "Websites built to be found, with SEO, GEO and marketing to help the right people reach you.",
    intro:
      "A good website only helps if the right people reach it. We build clear, fast sites and work on how they are found in search engines and AI answers.",
    offerings: [
      { name: "Websites", text: "Company sites and landing pages that explain what you do and make the next step obvious." },
      { name: "SEO", text: "Technical fixes, page structure and content that help search engines understand your pages." },
      { name: "GEO", text: "Generative engine optimization: clear, factual content that AI answer tools can read and cite." },
      { name: "Marketing", text: "Campaigns and content planned around who you want to reach and what you want them to do." },
    ],
    questions: [
      { q: "Can you promise a first place ranking?", a: "No. Search engines and AI tools decide what to show, and nobody outside them can promise a position or a mention." },
      { q: "What is the difference between SEO and GEO?", a: "SEO is about appearing in search results. GEO is about being understood and cited in AI written answers. Clear, useful pages help with both." },
      { q: "Can you improve the website we already have?", a: "Yes. We start by checking what works, then suggest whether to fix it or rebuild it." },
    ],
  },
  {
    slug: "sell",
    title: "Sell",
    line: "Turn visits into orders.",
    includes: "E-commerce, web apps, mobile apps",
    image: "/img/card-sell.webp",
    alt: "An open shell holding a glowing orange pearl",
    metaTitle: "E-commerce, Web App and Mobile App Development",
    metaDescription: "Online stores, web apps and mobile apps designed around how your customers buy.",
    intro:
      "Your customers should be able to find what they need and finish what they started. We design the journey first, then build the store or app around it.",
    offerings: [
      { name: "E-commerce", text: "Online stores with product pages, cart, checkout and order management." },
      { name: "Web apps", text: "Customer portals, booking tools, dashboards and other products that run in a browser." },
      { name: "Mobile apps", text: "Apps for phones, planned around the tasks people really do on them." },
    ],
    questions: [
      { q: "Should we build a mobile app or a web app?", a: "It depends on how often people will use it and what it needs from the phone. We compare both with you before building." },
      { q: "Do we need a fully custom online store?", a: "Not always. An existing store platform can be the better choice. We recommend custom work only where it earns its cost." },
      { q: "Can it connect to the tools we already use?", a: "Often, yes. It depends on what each tool allows, so we check this during planning." },
    ],
  },
  {
    slug: "run",
    title: "Run",
    line: "One system for how your business really works.",
    includes: "ERP, CRM, PLM, custom software",
    image: "/img/card-run.webp",
    alt: "Three linked glass rings underwater",
    metaTitle: "ERP, CRM, PLM and Custom Business Software",
    metaDescription: "ERP, CRM, PLM and custom software shaped around how your team works.",
    intro:
      "Spreadsheets and disconnected tools make work harder to follow. We map how your team works, then build or connect the system that fits it.",
    offerings: [
      { name: "ERP", text: "Keep operations such as orders, stock, purchasing and accounts connected." },
      { name: "CRM", text: "Track leads, customers, follow ups and sales in one place." },
      { name: "PLM", text: "Manage a product from idea and specification through to production." },
      { name: "Custom software", text: "Tools for the steps that ready made products do not cover well." },
    ],
    questions: [
      { q: "Custom software or a ready made product?", a: "A ready made product is often faster to start with. Custom software makes sense when your process is truly different. We help you compare." },
      { q: "Do we have to replace everything at once?", a: "No. We prefer to start with one important process, check it works, then add more." },
      { q: "What happens to our existing data?", a: "We plan the move early: what to bring, how to clean it and how to check it arrived correctly." },
    ],
  },
  {
    slug: "think",
    title: "Think",
    line: "Give your team AI that does real work.",
    includes: "AI assistants, agents, automation, RAG",
    image: "/img/card-think.webp",
    alt: "A jellyfish with glowing strands",
    metaTitle: "AI Assistants, Agents, Automation and RAG",
    metaDescription: "AI assistants, agents, automation and RAG systems built around real tasks.",
    intro:
      "AI is useful when it has a clear job. We pick a task worth improving, test it on realistic examples and decide where a person should stay in control.",
    offerings: [
      { name: "AI assistants", text: "Helpers that answer questions or draft work for your team or customers." },
      { name: "Agents", text: "Software that carries out steps in your tools, with limits and approvals you choose." },
      { name: "Automation", text: "Take repeated manual steps out of everyday work." },
      { name: "RAG", text: "Retrieval augmented generation: answers based on your own documents, with links back to sources." },
    ],
    questions: [
      { q: "Can AI make mistakes?", a: "Yes. That is why we test with realistic examples and keep human review for decisions that matter." },
      { q: "What happens to our data?", a: "It depends on the tools used. We agree what data is sent, where it goes and who can see it before building." },
      { q: "Do we need AI for this?", a: "Sometimes a simple rule or normal automation is better. We will say so." },
    ],
  },
];
