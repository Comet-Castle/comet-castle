"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { contact } from "@/lib/content";
import { Brick } from "@/components/ui/Brick";

/** Public Turnstile site key (undefined when Turnstile isn't configured). */
const TURNSTILE_SITE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

// Minimal typing for the Cloudflare Turnstile script's global API.
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

type Status = "idle" | "submitting" | "success" | "error";
type FieldColor = "blue" | "red" | "yellow" | "navy";

/** Label-pill look per colour (face + readable text + hard shadow). */
const LABEL_FACE: Record<FieldColor, string> = {
  blue: "bg-blue text-white shadow-[0_3px_0_var(--color-blue-shadow)]",
  red: "bg-red text-white shadow-[0_3px_0_var(--color-red-shadow)]",
  yellow: "bg-yellow text-navy shadow-[0_3px_0_var(--color-yellow-shadow)]",
  navy: "bg-navy text-white shadow-[0_3px_0_var(--color-navy-shadow)]",
};

/** Shared input styling: inset "paper" box with room for the floating label. */
const inputClass =
  "h-[50px] w-full rounded-[12px] border-2 border-[#ece7db] bg-[#faf8f2] px-3.5 font-body text-sm font-medium text-navy shadow-[inset_0_3px_6px_rgba(0,0,0,0.05)] placeholder:text-[#b7b2a6] focus:border-blue";

/** Colours of the four "submitting" dots. */
const DOT_COLORS = ["#ffffff", "#FDB913", "#ffffff", "#142A52"];

interface FieldLabelProps {
  color: FieldColor;
  htmlFor: string;
  float?: CSSProperties;
  children: ReactNode;
}

/** FieldLabel — floating coloured pill on a field's top border; a real label. */
function FieldLabel({ color, htmlFor, float, children }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      style={float}
      className={`cc-floaty absolute -top-2.5 left-3.5 z-10 rounded-full px-2.5 py-1 font-body text-[11px] font-bold ${LABEL_FACE[color]}`}
    >
      {children}
    </label>
  );
}

/** Inline error text under a field. */
function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1 font-body text-xs font-semibold text-red">{children}</p>
  );
}

/**
 * ContactForm — the interactive lead-capture form.
 *
 * Progressive enhancement: the underlying `<form>` POSTs to `/api/contact`, so
 * it works without JS (the API accepts form-encoded too). With JS, submit is
 * intercepted and sent as JSON, driving the submitting → success/error states
 * and inline field errors. Includes a honeypot and an optional Cloudflare
 * Turnstile widget (rendered only when a site key is configured).
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [tsToken, setTsToken] = useState<string | null>(null);
  const [tsError, setTsError] = useState("");
  const tsRef = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | null>(null);

  // Render the Turnstile widget when a site key is present.
  useEffect(() => {
    if (!TURNSTILE_SITE) return;
    let cancelled = false;
    const render = () => {
      if (cancelled || !tsRef.current || !window.turnstile) return;
      tsId.current = window.turnstile.render(tsRef.current, {
        sitekey: TURNSTILE_SITE,
        callback: (token: string) => {
          setTsToken(token);
          setTsError("");
        },
        "error-callback": (code?: string) => {
          setTsToken(null);
          setTsError(
            code
              ? `Spam check could not load (${code}). Please refresh and try again.`
              : "Spam check could not load. Please refresh and try again.",
          );
        },
        "expired-callback": () => {
          setTsToken(null);
          setTsError("Spam check expired. Please try again.");
        },
      });
    };
    if (window.turnstile) {
      render();
    } else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      s.async = true;
      s.defer = true;
      s.onload = () => render();
      document.head.appendChild(s);
    }
    return () => {
      cancelled = true;
      if (tsId.current && window.turnstile) window.turnstile.remove(tsId.current);
    };
  }, []);

  // Auto-reset the success state so another message can be sent.
  useEffect(() => {
    if (status !== "success") return;
    const id = setTimeout(() => setStatus("idle"), 4500);
    return () => clearTimeout(id);
  }, [status]);

  /** Submit handler: POST JSON to the API and reconcile the response. */
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setFieldErrors({});
    setServerMessage("");

    if (TURNSTILE_SITE && !tsToken) {
      setStatus("error");
      setServerMessage(tsError || "Please complete the spam check and try again.");
      return;
    }

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = tsToken ? { ...data, "cf-turnstile-response": tsToken } : data;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        fieldErrors?: Record<string, string>;
        message?: string;
      };

      if (res.ok && json.ok) {
        setStatus("success");
        form.reset();
        setTsToken(null);
        if (tsId.current && window.turnstile) window.turnstile.reset(tsId.current);
      } else {
        setStatus("error");
        setFieldErrors(json.fieldErrors ?? {});
        setServerMessage(json.message ?? "Something went wrong. Please try again.");
        if (tsId.current && window.turnstile) window.turnstile.reset(tsId.current);
      }
    } catch {
      setStatus("error");
      setServerMessage("Network error — please try again.");
    }
  }

  return (
    <form
      action="/api/contact"
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-5"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="relative">
          <FieldLabel color="blue" htmlFor="name" float={{ animationDuration: "4.5s" }}>
            {contact.fields.name.label}
          </FieldLabel>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder={contact.fields.name.placeholder}
            autoComplete={contact.fields.name.autoComplete}
            aria-invalid={!!fieldErrors.name}
            className={inputClass}
          />
          {fieldErrors.name && <FieldError>{fieldErrors.name}</FieldError>}
        </div>
        <div className="relative">
          <FieldLabel
            color="red"
            htmlFor="company"
            float={{ animationDuration: "5.2s", animationDelay: "0.4s" }}
          >
            {contact.fields.company.label}
          </FieldLabel>
          <input
            id="company"
            name="company"
            type="text"
            placeholder={contact.fields.company.placeholder}
            autoComplete={contact.fields.company.autoComplete}
            aria-invalid={!!fieldErrors.company}
            className={inputClass}
          />
          {fieldErrors.company && <FieldError>{fieldErrors.company}</FieldError>}
        </div>
      </div>

      <div className="relative">
        <FieldLabel
          color="navy"
          htmlFor="email"
          float={{ animationDuration: "4.8s", animationDelay: "0.2s" }}
        >
          {contact.fields.email.label}
        </FieldLabel>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder={contact.fields.email.placeholder}
          autoComplete={contact.fields.email.autoComplete}
          aria-invalid={!!fieldErrors.email}
          className={inputClass}
        />
        {fieldErrors.email && <FieldError>{fieldErrors.email}</FieldError>}
      </div>

      <div className="relative">
        <FieldLabel
          color="yellow"
          htmlFor="message"
          float={{ animationDuration: "5.5s", animationDelay: "0.6s" }}
        >
          {contact.fields.message.label}
        </FieldLabel>
        <textarea
          id="message"
          name="message"
          required
          rows={3}
          placeholder={contact.fields.message.placeholder}
          aria-invalid={!!fieldErrors.message}
          className={`${inputClass} h-auto min-h-[88px] resize-y pt-4`}
        />
        {fieldErrors.message && <FieldError>{fieldErrors.message}</FieldError>}
      </div>

      {/* Honeypot — invisible to humans, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Turnstile (only when configured). */}
      {TURNSTILE_SITE && (
        <div>
          <div ref={tsRef} className="flex justify-center" />
          {tsError && <FieldError>{tsError}</FieldError>}
        </div>
      )}

      <Brick
        type="submit"
        color={status === "success" ? "green" : "red"}
        disabled={status === "submitting"}
        className="w-full"
      >
        {status === "submitting" ? (
          <span className="flex items-center justify-center gap-2" aria-label="Sending">
            {DOT_COLORS.map((c, i) => (
              <span
                key={i}
                className="cc-bounce-dot h-[13px] w-[13px] rounded-[3px]"
                style={{ background: c, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
        ) : status === "success" ? (
          "Sent! ✓ We’ll reply within a day"
        ) : (
          contact.submitLabel
        )}
      </Brick>

      {status === "error" && serverMessage && (
        <p role="alert" className="text-center font-body text-sm font-semibold text-red">
          {serverMessage}
        </p>
      )}
    </form>
  );
}
