import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { SUPABASE_DEFAULTS, autoReply, notifyEmail, projectUrl, type Enquiry } from "@/lib/enquiry";

export type SaveResult =
  | { ok: true; emailed: boolean; emailProblem?: "not_set_up" | "send_failed" }
  | { ok: false; error: string };

// Saves a checked enquiry in Supabase, emails the team, and sends the sender a thank-you.
// Used by the "Write to us" form and the chatbot's hand-off. Server only.
// Supabase is reached with the public (publishable) key built into lib/enquiry.ts; the table only lets it
// add rows, never read them (see supabase/enquiries.sql). The Gmail keys stay on the server.
export async function saveEnquiry(e: Enquiry): Promise<SaveResult> {
  const env = process.env;
  const url = projectUrl(env.SUPABASE_URL?.trim() || SUPABASE_DEFAULTS.url);
  const key = env.SUPABASE_PUBLISHABLE_KEY?.trim() || SUPABASE_DEFAULTS.publishableKey;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("enquiries").insert(e);
  if (error) {
    console.error("Supabase insert failed:", error.message);
    return { ok: false, error: "Sorry, we couldn't save your message. Please try again." };
  }
  const missingMail = missingKeys(["GMAIL_USER", "GMAIL_APP_PASSWORD"]);
  if (missingMail) {
    console.warn(`Enquiry saved without emails. Missing keys: ${missingMail}`);
    return { ok: true, emailed: false, emailProblem: "not_set_up" };
  }

  // The message is already saved, so an email problem doesn't lose it.
  // Google shows App passwords in groups of four; the spaces aren't part of it.
  const user = env.GMAIL_USER!.trim();
  const mail = nodemailer.createTransport({ service: "gmail", auth: { user, pass: env.GMAIL_APP_PASSWORD!.replace(/\s/g, "") } });
  const from = `StepFree <${user}>`;
  try {
    await Promise.all([
      mail.sendMail({ from, to: env.NOTIFY_EMAIL?.trim() || user, replyTo: e.email, ...notifyEmail(e) }),
      mail.sendMail({ from, to: e.email, ...autoReply(e) }),
    ]);
    return { ok: true, emailed: true };
  } catch (err) {
    console.error("Email failed:", err instanceof Error ? err.message : err);
    return { ok: true, emailed: false, emailProblem: "send_failed" };
  }
}

// Names only, never values, so the log is safe to read.
function missingKeys(names: string[]) {
  return names.filter((n) => !process.env[n]?.trim()).join(", ");
}
