import { notifyOwner } from "@lovable.dev/email-js";
import type { ContactMessage } from "./contact";

export interface ContactDeps {
  insert: (row: { id: string; name: string; email: string; message: string; lang: string }) => Promise<{ ok: boolean }>;
  notify: typeof notifyOwner;
  apiKey: string | undefined;
}

export function ownerNotification(msg: ContactMessage) {
  return {
    subject: "New contact message from vibecodeworkshop.ch",
    text: `Name: ${msg.name}\nEmail: ${msg.email}\nLanguage: ${msg.lang}\n\n${msg.message}`,
    replyTo: msg.email,
  };
}

/** Stores the message first; the visitor's answer depends only on that insert. */
export async function submitContactMessage(msg: ContactMessage, deps: ContactDeps): Promise<{ ok: boolean }> {
  const id = crypto.randomUUID();
  const { ok } = await deps.insert({ id, name: msg.name, email: msg.email, message: msg.message, lang: msg.lang });
  if (!ok) return { ok: false };
  if (msg.website) return { ok: true }; // likely a bot: stored, not emailed
  await deps.notify(ownerNotification(msg), { apiKey: deps.apiKey, idempotencyKey: `contact-${id}` });
  return { ok: true };
}

export async function defaultContactDeps(): Promise<ContactDeps> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return {
    insert: async (row) => {
      const { error } = await supabaseAdmin.from("contact_submissions").insert(row);
      if (error) console.error("contact insert failed", error.message);
      return { ok: !error };
    },
    notify: notifyOwner,
    apiKey: process.env["LOVABLE_API_KEY"],
  };
}
