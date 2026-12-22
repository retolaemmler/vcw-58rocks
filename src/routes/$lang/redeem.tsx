import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { ArrowLeft, CalendarDays, Gift, Loader2, MapPin, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { redeemGiftVoucher } from "@/lib/gift-voucher.functions";

const title = "Redeem your gift voucher — Vibe Code Workshop";
const description = "Enter your Vibe Code Workshop gift voucher code to book your seat at the next evening workshop in Zürich.";

export const Route = createFileRoute("/$lang/redeem")({
  validateSearch: (search: Record<string, unknown>): { code?: string } => {
    const code = search["code"];
    return typeof code === "string" && code.length <= 40 ? { code } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
      setError(result.reason === "busy"
        ? "A booking with this code was just started. Please try again in a minute."
        : "This code isn’t valid or has already been used. Check the spelling and try again.");
    } catch {
      setError("We couldn’t start your booking. Please try again.");
    }
    setBusy(false);
  };

  return (
    <main className="voucher-page min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-xl">
        <Link to="/$lang" params={{ lang }} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to the workshop
        </Link>
        <section className="gift-voucher mt-10 rounded-3xl border border-festive-gold/50 p-7 shadow-lg sm:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold text-festive-berry"><Gift className="size-4 shrink-0" /> Gift voucher</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Redeem your voucher</h1>
          <p className="mt-3 text-muted-foreground">Enter the code from your gift card to book your seat at the next evening workshop. Your voucher covers the full ticket — there is nothing to pay.</p>
          <div className="mt-6 space-y-2 rounded-2xl border border-border bg-card p-4 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-primary" /> {t("hero.masterclass.date")}</p>
            <p className="flex items-center gap-3"><MapPin className="size-4 shrink-0 text-primary" /> {t("hero.masterclass.location")}</p>
          </div>
          <form onSubmit={(event) => void submit(event)} className="mt-6">
            <label htmlFor="voucher-code" className="mb-2 block text-sm font-medium">Voucher code</label>
            <Input id="voucher-code" required maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false}
              placeholder="VCW-XXXX-XXXX-XXXX" className="font-mono uppercase tracking-wider" value={code}
              onChange={(event) => setCode(event.target.value)} />
            {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
            <Button type="submit" className="mt-5 w-full" disabled={!hydrated || busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Ticket />} Book my evening workshop
            </Button>
          </form>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Prefer a later date? Email <a className="text-primary underline" href="mailto:reto@58rocks.com?subject=Redeem%20workshop%20gift%20voucher">reto@58rocks.com</a> and we’ll book you into the workshop of your choice.</p>
        </section>
      </div>
    </main>
  );
}
