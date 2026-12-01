"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, NEEDS } from "@/lib/contact-fields";

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

const FALLBACK = "We could not send your message. Please try again later.";

// Pretends to send. Nothing leaves the browser and nothing is saved.
const mockSend = () => new Promise<void>((resolve) => setTimeout(resolve, 900));

/** Without an endpoint the form runs in mock mode and says so on screen. */
export default function ContactForm({ endpoint }: { endpoint?: string }) {
  const mock = !endpoint;
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus({ state: "sending" });
    if (!endpoint) {
      await mockSend();
      setStatus({ state: "sent" });
      return;
    }
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), needs: data.getAll("needs") }),
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.ok) setStatus({ state: "sent" });
      else setStatus({ state: "error", message: body?.error ?? FALLBACK });
    } catch {
      setStatus({ state: "error", message: FALLBACK });
    }
  };

  if (status.state === "sent")
    return (
      <p className="form-done" role="status">
        {mock
          ? "Test complete. Your message was not sent, because this form is not connected yet."
          : "Message received. We'll be in touch."}
      </p>
    );

  return (
    <form className="contact-form" onSubmit={submit}>
      {mock && (
        <p className="form-test">
          <strong>Test form.</strong> Messages are not sent yet, so we will not receive your enquiry.
        </p>
      )}
      <label>Name<input name="name" autoComplete="name" required maxLength={LIMITS.name} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={LIMITS.email} /></label>
      <fieldset>
        <legend>What do you need?</legend>
        {NEEDS.map((need) => (
          <label className="chip" key={need}>
            <input type="checkbox" name="needs" value={need} /><span>{need}</span>
          </label>
        ))}
      </fieldset>
      <label>Budget (optional)<input name="budget" maxLength={LIMITS.budget} /></label>
      <label>
        Message
        <textarea name="message" rows={5} required minLength={LIMITS.minMessage} maxLength={LIMITS.message} />
      </label>
      <div className="trap" aria-hidden="true">
        <label>Leave this empty<input name="website_url" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <p className="form-note">
        {mock
          ? "What you type is not sent or saved."
          : "We use these details only to reply to your enquiry."}
      </p>
      <button className="button primary" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending..." : mock ? "Try sending" : "Send it ashore"}
      </button>
      {status.state === "error" && <p className="form-error" role="alert">{status.message}</p>}
    </form>
  );
}
