import { useState, type FormEvent } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { CalendarDays, Gift, Loader2, MapPin, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/sections/FooterSection";
import { redeemGiftVoucher } from "@/lib/gift-voucher.functions";

const HEAD_META = {
  en: {
    title: "Redeem your gift voucher — Vibe Code Workshop",
    description: "Enter your Vibe Code Workshop gift voucher code to book your seat at the next evening workshop in Zürich.",
  },
  de: {
    title: "Gutschein einlösen — Vibe Code Workshop",
    description: "Gib deinen Gutscheincode für den Vibe Code Workshop ein und buche deinen Platz für den nächsten Abend-Workshop in Zürich.",
  },
} as const;

export const Route = createFileRoute("/$lang/redeem")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { code?: string } => {
    const code = search["code"];
    return typeof code === "string" && code.length <= 40 ? { code } : {};
  },
  head: ({ params }) => {
    const locale = params.lang === "de" ? "de" : "en";
    const { title, description } = HEAD_META[locale];
    const url = `https://vibecodeworkshop.ch/${locale}/redeem`;
    return {
      links: [{ rel: "canonical", href: url }],
      meta: [
        { property: "og:url", content: url },
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: RedeemVoucher,
});

function RedeemVoucher() {
  const { lang } = Route.useParams();
  const { code: initialCode } = Route.useSearch();
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const redeem = useServerFn(redeemGiftVoucher);
  const [code, setCode] = useState(initialCode ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await redeem({ data: { lang, code } });
      if (result.ok) return window.location.assign(result.url);
      setError(t(result.reason === "busy" ? "redeem.busyError" : "redeem.invalidError"));
    } catch {
      setError(t("redeem.genericError"));
    }
    setBusy(false);
  };

  return (
    <div className="voucher-page min-h-screen">
      <Navbar solid />
      <main className="px-4 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-28">
      <div className="mx-auto max-w-xl">
        <section className="gift-voucher mt-10 rounded-2xl border border-border/70 bg-card p-7 shadow-xs sm:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Gift className="size-4 shrink-0" /> {t("redeem.eyebrow")}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{t("redeem.title")}</h1>
          <p className="mt-3 text-muted-foreground">{t("redeem.description")}</p>
          <div className="mt-6 space-y-2 rounded-2xl border border-border/70 bg-section-alt p-4 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-primary" /> {t("hero.masterclass.date")}</p>
            <p className="flex items-center gap-3"><MapPin className="size-4 shrink-0 text-primary" /> {t("hero.masterclass.location")}</p>
          </div>
          <form onSubmit={(event) => void submit(event)} className="mt-6">
            <label htmlFor="voucher-code" className="mb-2 block text-sm font-medium">{t("redeem.codeLabel")}</label>
            <Input id="voucher-code" required maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false}
              placeholder="VCW-XXXX-XXXX-XXXX" className="font-mono uppercase tracking-wider" value={code}
              onChange={(event) => setCode(event.target.value)} />
            {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
            <Button type="submit" size="lg" className="mt-5 w-full rounded-xl font-medium" disabled={!hydrated || busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Ticket />} {t("redeem.submit")}
            </Button>
          </form>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            {t("redeem.laterDatePrefix")} <a className="text-primary underline" href={`mailto:reto@58rocks.com?subject=${encodeURIComponent(t("redeem.emailSubject"))}`}>reto@58rocks.com</a> {t("redeem.laterDateSuffix")}
          </p>
        </section>
      </div>
      </main>
      <FooterSection />
    </div>
  );
}
