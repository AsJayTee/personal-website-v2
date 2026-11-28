"use client";

import { useRef, useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { contact } from "@/content/site";

type Status = { type: "idle" | "success" | "error"; text: string };

const field =
  // Focus is a quiet step: the border firms up a little and the field lightens a touch. No bright ring.
  "w-full rounded-[10px] border border-line-strong bg-card px-4 py-3 text-[15px] text-fg placeholder:text-subtle outline-none transition-colors duration-150 focus:border-fg/30 focus:bg-raised focus-visible:outline-none";

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>({ type: "idle", text: "" });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formRef.current) return;
    setSending(true);
    setStatus({ type: "idle", text: "" });

    try {
      // Same EmailJS service, template and key as V1; the field names (name, email, message) match the template.
      await emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "",
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "",
        formRef.current,
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "" },
      );
      formRef.current.reset();
      setStatus({ type: "success", text: contact.success });
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus({ type: "error", text: contact.error });
    } finally {
      setSending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-muted">
          Name
          <input name="name" type="text" autoComplete="name" placeholder="Your name" required className={field} />
        </label>
        <label className="flex flex-col gap-2 text-sm text-muted">
          Email
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-sm text-muted">
        Message
        <textarea name="message" rows={5} placeholder="What are you working on?" required className={`${field} resize-y`} />
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-12 items-center justify-center rounded-full bg-fg px-6 text-[15px] font-medium text-bg transition-opacity duration-150 hover:opacity-85 active:scale-[0.98] disabled:opacity-50"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${status.type === "error" ? "text-red-600 dark:text-red-400" : "text-muted"}`}
        >
          {status.text}
        </p>
      </div>
    </form>
  );
}
