import { describe, expect, it, vi } from "vitest";
import { contactSchema } from "@/lib/contact";
import { submitContactMessage, type ContactDeps } from "@/lib/contact.server";

const valid = { name: "Anna", email: "Anna@Example.com ", message: "Do you run workshops for teams?", lang: "de" };

function deps(ok = true) {
  const insert = vi.fn<ContactDeps["insert"]>().mockResolvedValue({ ok });
  const notify = vi.fn().mockResolvedValue({ sent: true }) as unknown as ContactDeps["notify"];
  return { insert, notify, apiKey: "test-key" } satisfies ContactDeps;
}

describe("contact form", () => {
  it("stores each message and emails the owner with a reply-to of the visitor", async () => {
    const d = deps();
    const msg = contactSchema.parse(valid);
    expect(await submitContactMessage(msg, d)).toEqual({ ok: true });
    expect(d.insert).toHaveBeenCalledTimes(1);
    const row = d.insert.mock.calls[0]![0];
    expect(row).toMatchObject({ name: "Anna", email: "anna@example.com", lang: "de" });
    expect(d.notify).toHaveBeenCalledTimes(1);
    const [note, opts] = vi.mocked(d.notify).mock.calls[0]!;
    expect(note.replyTo).toBe("anna@example.com");
    expect(note.text).toContain("Do you run workshops for teams?");
    expect(opts.idempotencyKey).toBe(`contact-${row.id}`);
  });

  it("does not email when the message could not be stored", async () => {
    const d = deps(false);
    expect(await submitContactMessage(contactSchema.parse(valid), d)).toEqual({ ok: false });
    expect(d.notify).not.toHaveBeenCalled();
  });

  it("stores but does not email messages that filled the hidden bot field", async () => {
    const d = deps();
    expect(await submitContactMessage(contactSchema.parse({ ...valid, website: "spam.example" }), d)).toEqual({ ok: true });
    expect(d.insert).toHaveBeenCalledTimes(1);
    expect(d.notify).not.toHaveBeenCalled();
  });

  it("rejects an invalid email or an empty message", () => {
    expect(contactSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "  " }).success).toBe(false);
  });
});
