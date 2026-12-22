import { useEffect, useState } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import QRCode from "qrcode";
import { Gift, TreePine, Snowflake, Check, CalendarDays, Ticket, Loader2, PencilLine, Eye, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/sections/FooterSection";
import { buyGiftVoucher, getGiftVoucher } from "@/lib/gift-voucher.functions";

const HEAD_META = {
  en: {
    title: "Christmas Gift Voucher — Vibe Code Workshop",
    description: "Give an evening of creativity: a CHF 250 Christmas gift voucher for any upcoming Vibe Code Workshop evening, by 58rocks GmbH. Personalize it, print it, and let the recipient choose the date.",
  },
  de: {
    title: "Weihnachtsgutschein — Vibe Code Workshop",
    description: "Verschenke einen Abend voller Kreativität: Ein Weihnachtsgutschein für CHF 250 für einen kommenden Vibe Code Workshop Abend von 58rocks GmbH. Personalisieren, ausdrucken und den Termin frei wählen lassen.",
  },
} as const;

const DRAFT_KEY = "vcw-gift-card-draft";

export const Route = createFileRoute("/$lang/voucher")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => {
    const sessionId = search["session_id"];
    return typeof sessionId === "string" && /^cs_[a-zA-Z0-9_]+$/.test(sessionId) ? { session_id: sessionId } : {};
  },
  head: ({ params }) => {
    const locale = params.lang === "de" ? "de" : "en";
    const { title, description } = HEAD_META[locale];
    const image = `https://vibecodeworkshop.ch/voucher-share-${locale}.jpg`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `https://vibecodeworkshop.ch/${locale}/voucher` },
        { property: "og:image", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: `https://vibecodeworkshop.ch/${locale}/voucher` }],
    };
  },
  component: ChristmasVoucher,
});

function ChristmasVoucher() {
  const { lang } = Route.useParams();
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const defaultMessage = t("voucher.defaultMessage");
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState(defaultMessage);
  const [messageEdited, setMessageEdited] = useState(false);
  const { session_id: sessionId } = Route.useSearch();
  const buy = useServerFn(buyGiftVoucher);
  const load = useServerFn(getGiftVoucher);
  const [code, setCode] = useState<string | null>(null);
  const [purchase, setPurchase] = useState<"idle" | "starting" | "confirming" | "delayed" | "invalid">(sessionId ? "confirming" : "idle");
  const [buyError, setBuyError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const redemptionUrl = `https://vibecodeworkshop.ch/${lang}/redeem${code ? `?code=${encodeURIComponent(code)}` : ""}`;
  const includes = t("voucher.includes", { returnObjects: true }) as string[];

  useEffect(() => {
    if (!messageEdited) setMessage(defaultMessage);
  }, [defaultMessage, messageEdited]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(redemptionUrl, { width: 256, margin: 1 })
      .then((url) => { if (!cancelled) setQrDataUrl(url); })
      .catch(() => { if (!cancelled) setQrDataUrl(""); });
    return () => { cancelled = true; };
  }, [redemptionUrl]);

  // The names and message survive the trip to the payment page and back.
  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Record<string, unknown> | null;
      if (typeof draft?.["recipient"] === "string") setRecipient(draft["recipient"]);
      if (typeof draft?.["sender"] === "string") setSender(draft["sender"]);
      if (typeof draft?.["message"] === "string") {
        setMessage(draft["message"]);
        setMessageEdited(true);
      }
    } catch { /* nothing saved */ }
  }, []);

  // After payment, wait for the voucher code to be issued.
  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = async (attempt: number) => {
      try {
        const result = await load({ data: { sessionId } });
        if (stopped) return;
        if (result.status === "ready") {
          // Opened from the email link: fill in what the buyer wrote, unless this browser already has it.
          const { recipient: savedRecipient, sender: savedSender, message: savedMessage } = result.card;
          setRecipient((current) => current || savedRecipient);
          setSender((current) => current || savedSender);
          if (savedMessage) {
            setMessageEdited((edited) => {
              if (!edited) setMessage(savedMessage);
              return true;
            });
          }
          return setCode(result.code);
        }
        if (result.status === "invalid") return setPurchase("invalid");
      } catch { /* retry below */ }
      if (stopped) return;
      if (attempt >= 15) return setPurchase("delayed");
      timer = setTimeout(() => void check(attempt + 1), 2000);
    };
    void check(0);
    return () => { stopped = true; clearTimeout(timer); };
  }, [sessionId, load]);

  const startPurchase = async () => {
    setPurchase("starting");
    setBuyError(null);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ recipient, sender, message }));
      const { url } = await buy({ data: { lang, recipient, sender, message } });
      window.location.assign(url);
    } catch {
      setPurchase("idle");
      setBuyError(t("voucher.paymentError"));
    }
  };

  return (
    <div className="voucher-page min-h-screen">
      <div className="voucher-screen-only">
        <Navbar solid />
      </div>
      <main className="voucher-content min-h-screen px-4 pb-8 pt-24 sm:px-8 sm:pb-12 sm:pt-28">
      <div className="voucher-screen-only mx-auto max-w-6xl">
        <header className="mb-10 mt-10 max-w-2xl lg:max-w-none">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Snowflake className="size-4" /> {t("voucher.eyebrow")}</p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-festive-brown sm:text-5xl lg:whitespace-nowrap">{t("voucher.headline")}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{t("voucher.intro")}</p>
        </header>
      </div>

      <div className="voucher-layout mx-auto max-w-6xl">
        <div className="min-w-0">
          <div className="voucher-screen-only mb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{t("voucher.personalizeHint")}</p>
              <div className="flex flex-wrap items-center gap-2">
                {!code && purchase !== "confirming" && purchase !== "delayed" && (
                  <Button disabled={!hydrated || purchase === "starting"} onClick={() => void startPurchase()}>
                    {purchase === "starting" ? <Loader2 className="animate-spin" /> : <Gift />} {t("voucher.buyButton")}
                  </Button>
                )}
                <Button type="button" variant="outline" disabled={!hydrated} onClick={() => window.print()}>
                  {code ? <Printer /> : <Eye />} {t(code ? "voucher.printPdf" : "voucher.previewPdf")}
                </Button>
              </div>
            </div>
            {!code && purchase !== "confirming" && purchase !== "delayed" && (
              <div className="mt-2 text-right">
                {purchase === "invalid" && <p role="alert" className="mb-2 text-sm text-destructive">{t("voucher.invalidLink")}</p>}
                {buyError && <p role="alert" className="mb-2 text-sm text-destructive">{buyError}</p>}
              </div>
            )}
          </div>
        <article aria-label={t("voucher.previewAriaLabel")} className="gift-voucher relative isolate overflow-hidden rounded-3xl border border-festive-gold/50 p-7 shadow-lg sm:p-12">
          <div aria-hidden="true" className="voucher-ribbon absolute inset-x-0 top-0 h-2" />
          <svg aria-hidden="true" viewBox="0 0 150 150" className="voucher-ornaments pointer-events-none absolute right-5 top-0 -z-10 w-28 sm:right-10 sm:w-36" fill="none">
            <path d="M35 0v62M105 0v34" stroke="var(--festive-gold)" strokeWidth="1.5" />
            <rect x="30" y="61" width="10" height="7" rx="2" fill="var(--festive-gold)" />
            <circle cx="35" cy="89" r="22" fill="var(--festive-berry)" />
            <path d="M14 89h42M35 68c-13 12-13 30 0 43M35 68c13 12 13 30 0 43" stroke="var(--festive-gold)" strokeWidth="1" />
            <rect x="100" y="33" width="10" height="7" rx="2" fill="var(--festive-gold)" />
            <circle cx="105" cy="60" r="21" fill="var(--festive-evergreen)" />
            <path d="m105 47 3 9 9 4-9 3-3 10-3-10-9-3 9-4Z" fill="var(--festive-gold)" />
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-16 right-4 -z-10 flex items-end text-festive-evergreen/10"><TreePine className="size-24" strokeWidth={1} /><TreePine className="-ml-10 size-40" strokeWidth={1} /></div>
          <div className="mb-9 mt-4 inline-flex items-center gap-2 rounded-full border border-festive-gold/40 bg-festive-paper px-4 py-2 text-xs font-semibold uppercase tracking-widest text-festive-berry"><Gift className="size-4 shrink-0" /> {t("voucher.badge")}</div>
          <h2 className="voucher-title text-4xl font-bold leading-tight sm:text-5xl">{t("voucher.cardTitle")}</h2>
          <p className="mt-4 max-w-md text-muted-foreground">{t("voucher.cardSubtitle")}</p>

          <div className="my-8 grid grid-cols-2 gap-6 border-y border-border py-6">
            <div className="min-w-0">
              <label htmlFor="gift-recipient" className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">{t("voucher.forLabel")} <PencilLine aria-hidden="true" className="voucher-screen-only size-3" /></label>
              <Input id="gift-recipient" aria-label={t("voucher.forAriaLabel")} data-testid="voucher-recipient" placeholder={t("voucher.forPlaceholder")} maxLength={60} value={recipient} onChange={(event) => setRecipient(event.target.value)} className="voucher-inline-field mt-1 -ml-2 h-auto px-2 py-1 font-display text-xl font-semibold md:text-xl" />
            </div>
            <div className="min-w-0">
              <label htmlFor="gift-sender" className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">{t("voucher.fromLabel")} <PencilLine aria-hidden="true" className="voucher-screen-only size-3" /></label>
              <Input id="gift-sender" aria-label={t("voucher.fromAriaLabel")} data-testid="voucher-sender" placeholder={t("voucher.fromPlaceholder")} maxLength={60} value={sender} onChange={(event) => setSender(event.target.value)} className="voucher-inline-field mt-1 -ml-2 h-auto px-2 py-1 font-display text-xl font-semibold md:text-xl" />
            </div>
          </div>
          <label htmlFor="gift-message" className="sr-only">{t("voucher.messageAriaLabel")}</label>
          <Textarea id="gift-message" aria-label={t("voucher.messageAriaLabel")} data-testid="voucher-message" maxLength={240} rows={3} value={message} onChange={(event) => { setMessage(event.target.value); setMessageEdited(true); }} className="voucher-inline-field -ml-2 min-h-24 resize-none px-2 py-1 text-lg italic [field-sizing:content]" />

          <div className="mt-8 space-y-3 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-primary" /> {t("voucher.validity")}</p>
            <p className="text-muted-foreground">{t("voucher.choiceOfDate")}</p>
          </div>
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_80px] items-center gap-3 rounded-2xl border border-dashed border-festive-gold bg-festive-paper p-4 sm:grid-cols-[minmax(0,1fr)_112px] sm:gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground"><Ticket className="size-4 shrink-0 text-festive-berry" /> {t("voucher.codeLabel")}</p>
              <p data-testid="voucher-code" className="mt-2 break-all font-mono text-xl font-semibold tracking-wider">{code ?? t("voucher.codePending")}</p>
              <p className="mt-2 wrap-anywhere text-sm text-muted-foreground">{t("voucher.redeemPrefix")} <span className="font-medium text-foreground">vibecodeworkshop.ch/{lang}/redeem</span> {t("voucher.redeemSuffix")}</p>
            </div>
            <div className="shrink-0 text-center">
              {qrDataUrl ? (
                <img data-testid="voucher-qr" src={qrDataUrl} alt={t("voucher.qrAlt")} className="size-20 rounded-md border border-border bg-white p-1 sm:size-28" />
              ) : (
                <div role="img" aria-label={t("voucher.qrPreparing")} className="size-20 rounded-md border border-border bg-white sm:size-28" />
              )}
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("voucher.scanToRedeem")}</p>
            </div>
          </div>
          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground">
            {includes.map((item) => <li key={item} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</li>)}
          </ul>
          <footer className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">{t("voucher.providedBy")}</p>
            <p className="mt-2">{t("voucher.terms")}</p>
          </footer>
        </article>
        </div>

      </div>
      </main>
      <div className="voucher-screen-only">
        <FooterSection />
      </div>
    </div>
  );
}