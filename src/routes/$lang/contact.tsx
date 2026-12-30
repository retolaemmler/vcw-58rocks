import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CheckCircle, Loader2, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/sections/FooterSection";
import { contactSchema } from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";

const CONTACT_EMAIL = "reto@58rocks.com";

const HEAD_META = {
  en: {
    title: "Contact — Vibe Code Workshop",
    description: "Questions about the Vibe Code Workshop, a company workshop or licensing? Send 58rocks GmbH a message or email us directly.",
  },
  de: {
    title: "Kontakt — Vibe Code Workshop",
    description: "Fragen zum Vibe Code Workshop, zu Firmen-Workshops oder zur Lizenzierung? Schreib 58rocks GmbH eine Nachricht oder direkt eine E-Mail.",
  },
} as const;

export const Route = createFileRoute("/$lang/contact")({
  staticData: { sitemap: true },
  head: ({ params }) => {
    const locale = params.lang === "de" ? "de" : "en";
    const { title, description } = HEAD_META[locale];
    const url = `https://vibecodeworkshop.ch/${locale}/contact`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "de" ? "de" : "en";
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "message", string>>>({});
  const send = useServerFn(sendContactMessage);
  const mutation = useMutation({ mutationFn: send });
  const done = mutation.data?.ok === true;
  const failed = mutation.isError || mutation.data?.ok === false;

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (field !== "website") setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    const parsed = contactSchema.safeParse({ ...form, lang });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "message") next[key] = t(`contact.errors.${key}`);
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: { ...form, lang } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar solid />
      <main className="grow pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">{t("contact.title")}</h1>
            <p className="text-muted-foreground">{t("contact.intro")}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs">
            {done ? (
              <div role="status" className="flex flex-col items-center text-center gap-3 py-8">
                <CheckCircle className="w-10 h-10 text-primary" />
                <h2 className="font-display text-xl font-semibold text-foreground">{t("contact.successTitle")}</h2>
                <p className="text-muted-foreground text-sm">{t("contact.successText")}</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">{t("contact.name")}</Label>
                  <Input id="contact-name" autoComplete="name" maxLength={100} value={form.name} onChange={update("name")}
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? "contact-name-error" : undefined} />
                  {errors.name && <p id="contact-name-error" className="text-sm text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">{t("contact.email")}</Label>
                  <Input id="contact-email" type="email" autoComplete="email" maxLength={255} value={form.email} onChange={update("email")}
                    aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-email-error" : undefined} />
                  {errors.email && <p id="contact-email-error" className="text-sm text-destructive">{errors.email}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-message">{t("contact.message")}</Label>
                  <Textarea id="contact-message" rows={6} maxLength={3000} value={form.message} onChange={update("message")}
                    placeholder={t("contact.messagePlaceholder")}
                    aria-invalid={!!errors.message} aria-describedby={errors.message ? "contact-message-error" : undefined} />
                  {errors.message && <p id="contact-message-error" className="text-sm text-destructive">{errors.message}</p>}
                </div>
                <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
                </div>
                {failed && <p role="alert" className="text-sm text-destructive">{t("contact.errorText", { email: CONTACT_EMAIL })}</p>}
                <Button type="submit" size="lg" className="w-full rounded-xl" disabled={mutation.isPending}>
                  {mutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  {t("contact.send")}
                </Button>
              </form>
            )}
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            {t("contact.orEmail")}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1 font-medium text-primary hover:text-primary/80">
              <Mail className="w-4 h-4" /> {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
