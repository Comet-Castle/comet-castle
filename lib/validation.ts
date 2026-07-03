import { z } from "zod";

/**
 * Contact-form schema, shared by the client (for pre-submit hints) and the
 * server route (source of truth). Field messages are user-facing.
 */
export const contactSchema = z.object({
  name: z.string().min(1, "Please enter your name.").max(120),
  company: z.string().max(120).optional(),
  email: z.string().email("Please enter a valid email.").max(200),
  message: z
    .string()
    .min(5, "Tell us a little more (at least 5 characters).")
    .max(5000),

  /**
   * Honeypot — a visually-hidden field named to look legitimate. Humans leave
   * it empty; bots tend to fill it. The route silently "succeeds" when it's
   * filled. Not validated here (handled in the route) so it never surfaces.
   */
  website: z.string().optional(),

  /** Cloudflare Turnstile token (present only when Turnstile is configured). */
  "cf-turnstile-response": z.string().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
