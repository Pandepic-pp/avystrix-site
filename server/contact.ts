/**
 * Sends a contact form enquiry through Resend.
 * SERVER ONLY. Never import this from a component: it uses the secret API key.
 * It uses the standard Request and Response objects, so a small adapter can run it
 * on most serverless hosts. A static export cannot run it by itself.
 */
import { LIMITS, NEEDS } from "../lib/contact-fields";

export type ContactEnv = {
  RESEND_API_KEY?: string;
  /** Where enquiries are delivered. */
  CONTACT_TO_EMAIL?: string;
  /** Sender, for example: Avystrix <hello@your-verified-domain> */
  CONTACT_FROM_EMAIL?: string;
  /** The site that may send the form, for example: https://avystrix.com */
  SITE_ORIGIN?: string;
};

const MAX_BODY = 20_000;
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const oneLine = (value: string) => value.replace(/[\r\n\t]+/g, " ");

export async function handleContact(
  request: Request,
  env: ContactEnv,
  send: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== "POST") return reply(405, { error: "Method not allowed." });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, SITE_ORIGIN } = env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL || !SITE_ORIGIN) {
    console.error("Contact form: a required environment variable is missing.");
    return reply(500, { error: "The form is not set up yet." });
  }
  // Stops other websites from posting through a visitor's browser. It does not stop bots.
  if (request.headers.get("origin") !== SITE_ORIGIN) return reply(403, { error: "Not allowed." });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply(415, { error: "Unsupported request." });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: "That message is too long." });
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== "object") throw new Error("not an object");
  } catch {
    return reply(400, { error: "Unsupported request." });
  }

  // Hidden field. People never fill it, but many simple bots do.
  if (text(data.website_url)) return reply(200, { ok: true });

  const name = oneLine(text(data.name));
  const email = text(data.email);
  const budget = oneLine(text(data.budget));
  const message = text(data.message);
  const needs = Array.isArray(data.needs)
    ? NEEDS.filter((need) => (data.needs as unknown[]).includes(need))
    : [];

  if (!name || name.length > LIMITS.name) return reply(400, { error: "Please enter your name." });
  if (email.length > LIMITS.email || !EMAIL.test(email))
    return reply(400, { error: "Please enter a valid email address." });
  if (budget.length > LIMITS.budget) return reply(400, { error: "Please shorten the budget field." });
  if (message.length < LIMITS.minMessage || message.length > LIMITS.message)
    return reply(400, { error: `Your message needs ${LIMITS.minMessage} to ${LIMITS.message} characters.` });

  try {
    const result = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `New enquiry from ${name}`,
        // Plain text only, so nothing a visitor types is treated as HTML.
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Needs: ${needs.join(", ") || "Not selected"}`,
          `Budget: ${budget || "Not given"}`,
          "",
          message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!result.ok) {
      console.error(`Contact form: Resend returned ${result.status}.`);
      return reply(502, { error: "We could not send your message. Please try again later." });
    }
  } catch {
    console.error("Contact form: could not reach Resend.");
    return reply(502, { error: "We could not send your message. Please try again later." });
  }
  return reply(200, { ok: true });
}
