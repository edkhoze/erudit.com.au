"use client";

// The contact form, shared by the website (/contact and the home page) and the game's Phone
// Box, so both look after messages the same way. Words come from src/content/site.ts.
import { useId, useState, type FormEvent } from "react";
import { CONTACT } from "@/content/site";
import { HONEYPOT_FIELD, sendContactMessage, type ContactSource } from "@/lib/contact";

type Status = "idle" | "sending" | "sent" | "error";

const THEMES = {
  // Website: cream card, ink outlines.
  light: {
    form: "retro bg-card p-6",
    label: "text-sm font-semibold text-ink",
    input:
      "w-full rounded border-2 border-ink bg-white px-3 text-base text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink",
    button: "retro-sm bg-ink text-paper hover:bg-[#2c2f36]",
    note: "text-sm text-muted",
    success: "rounded border-2 border-[#2f6a19] bg-[#e4ecd9] p-3 text-[#1e4a10]",
    error: "rounded border-2 border-[#a8261f] bg-[#fbe4e1] p-3 text-[#7d1a15]",
  },
  // Game: dark panel, like the rest of the game's dialogs.
  dark: {
    form: "rounded-md border border-[#3a3f4b] p-4",
    label: "text-sm font-semibold text-[#f4efe6]",
    input:
      "w-full rounded-md border border-[#4a4f5e] bg-[#15171c] px-3 text-base text-[#f4efe6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b54a]",
    button: "rounded-md bg-[#f4efe6] text-[#15171c] hover:bg-white",
    note: "text-sm text-[#a7a296]",
    success: "rounded-md border border-[#6cc04a] bg-[#1f2a1b] p-3 text-[#cfe9c2]",
    error: "rounded-md border border-[#e8453c] bg-[#2d1a19] p-3 text-[#f6c9c5]",
  },
};

export function ContactForm({ source, theme }: { source: ContactSource; theme: keyof typeof THEMES }) {
  const t = THEMES[theme];
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    const ok = await sendContactMessage({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
      botcheck: String(data.get(HONEYPOT_FIELD) ?? ""),
      source,
    });
    if (ok) form.reset();
    setStatus(ok ? "sent" : "error");
  }

  const f = CONTACT.form;
  return (
    <form onSubmit={submit} aria-label={f.title} className={`flex w-full flex-col gap-4 select-text ${t.form}`}>
      <label className={`flex flex-col gap-1.5 ${t.label}`}>
        {f.name}
        <input name="name" required autoComplete="name" maxLength={200} className={`h-11 ${t.input}`} />
      </label>
      <label className={`flex flex-col gap-1.5 ${t.label}`}>
        {f.email}
        <input name="email" type="email" required autoComplete="email" maxLength={200} className={`h-11 ${t.input}`} />
      </label>
      <label className={`flex flex-col gap-1.5 ${t.label}`}>
        {f.message}
        <textarea name="message" required rows={5} maxLength={5000} className={`py-2 ${t.input}`} />
      </label>
      {/* Honeypot: hidden from people and screen readers; bots that fill it are flagged as spam. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor={`${id}-bc`}>Leave this empty</label>
        <input id={`${id}-bc`} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className={`h-12 font-bold disabled:opacity-60 ${t.button}`}
      >
        {status === "sending" ? f.sending : f.send}
      </button>
      <p className={`m-0 ${t.note}`}>{f.privacy}</p>
      <div aria-live="polite" role="status">
        {status === "sent" && <p className={`m-0 ${t.success}`}>{f.success}</p>}
        {status === "error" && <p className={`m-0 ${t.error}`}>{f.error}</p>}
      </div>
    </form>
  );
}
