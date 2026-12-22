import { useEffect, useState } from "react";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Gift, TreePine, Snowflake, Printer, ArrowLeft, Check, CalendarDays, Ticket, Loader2, PencilLine, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buyGiftVoucher, getGiftVoucher } from "@/lib/gift-voucher.functions";

const title = "Christmas Gift Voucher — Vibe Code Workshop";
const description = "Give an evening of creativity: a CHF 250 Christmas gift voucher for any upcoming Vibe Code Workshop evening, by 58rocks GmbH. Personalize it, print it, and let the recipient choose the date.";

const DRAFT_KEY = "vcw-gift-card-draft";
const DEFAULT_MESSAGE = "Merry Christmas! Here’s an evening to bring your ideas to life.";

export const Route = createFileRoute("/$lang/voucher")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => {
    const sessionId = search["session_id"];
    return typeof sessionId === "string" && /^cs_[a-zA-Z0-9_]+$/.test(sessionId) ? { session_id: sessionId } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://vibecodeworkshop.ch/en/voucher" }],
  }),
  component: ChristmasVoucher,
});

function ChristmasVoucher() {
  const { lang } = Route.useParams();
  const hydrated = useHydrated();
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [preview, setPreview] = useState(false);
  const { session_id: sessionId } = Route.useSearch();
  const buy = useServerFn(buyGiftVoucher);
  const load = useServerFn(getGiftVoucher);
  const [code, setCode] = useState<string | null>(null);
  const [purchase, setPurchase] = useState<"idle" | "starting" | "confirming" | "delayed" | "invalid">(sessionId ? "confirming" : "idle");
  const [buyError, setBuyError] = useState<string | null>(null);

  // The names and message survive the trip to the payment page and back.
  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Record<string, unknown> | null;
      if (typeof draft?.["recipient"] === "string") setRecipient(draft["recipient"]);
      if (typeof draft?.["sender"] === "string") setSender(draft["sender"]);
      if (typeof draft?.["message"] === "string") setMessage(draft["message"]);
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
        if (result.status === "ready") return setCode(result.code);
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
      const { url } = await buy({ data: { lang } });
      window.location.assign(url);
    } catch {
      setPurchase("idle");
      setBuyError("We couldn’t open the payment page. Please try again.");
    }
  };

  return (
    <main className="voucher-page min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="voucher-screen-only mx-auto max-w-6xl">
        <Link to="/$lang" params={{ lang }} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to the workshop
        </Link>
        <header className="mb-10 mt-10 max-w-2xl">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Snowflake className="size-4" /> A Christmas gift with a future</p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Give an evening.<br /><span className="text-festive-berry">Unwrap a new skill.</span></h1>
          <p className="mt-4 text-lg text-muted-foreground">A hands-on evening to turn an idea into a real app. Valid for any upcoming workshop — let the recipient choose the date. Personalize the gift card, buy the voucher for CHF 250, then print it or save it as a PDF.</p>
        </header>
      </div>

      <div className="voucher-layout mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="voucher-screen-only mb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{preview ? "Clean preview — this is how your voucher will print." : "Click any dashed field on the voucher to edit it."}</p>
              <div className="flex flex-wrap items-center gap-2">
                {!code && purchase !== "confirming" && purchase !== "delayed" && (
                  <Button disabled={!hydrated || purchase === "starting"} onClick={() => void startPurchase()}>
                    {purchase === "starting" ? <Loader2 className="animate-spin" /> : <Gift />} Buy voucher · CHF 250
                  </Button>
                )}
                <Button type="button" variant="outline" aria-pressed={preview} onClick={() => setPreview((current) => !current)}>
                  {preview ? <PencilLine /> : <Eye />} {preview ? "Edit voucher" : "Preview voucher"}
                </Button>
              </div>
            </div>
            {!code && purchase !== "confirming" && purchase !== "delayed" && (
              <div className="mt-2 text-right">
                {purchase === "invalid" && <p role="alert" className="mb-2 text-sm text-destructive">We couldn’t find a paid voucher for this link.</p>}
                {buyError && <p role="alert" className="mb-2 text-sm text-destructive">{buyError}</p>}
                <p className="text-xs leading-relaxed text-muted-foreground">Secure payment by card. Your voucher code appears here and arrives by email.</p>
              </div>
            )}
          </div>
        <article aria-label="Christmas gift voucher preview" className="gift-voucher relative isolate overflow-hidden rounded-3xl border border-festive-gold/50 p-7 shadow-lg sm:p-12">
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
          <div className="flex items-center justify-end gap-4">
            <Snowflake aria-hidden="true" className="size-6 shrink-0 text-festive-gold" />
          </div>
          <div className="mb-9 mt-4 inline-flex items-center gap-2 rounded-full border border-festive-gold/40 bg-festive-paper px-4 py-2 text-xs font-semibold uppercase tracking-widest text-festive-berry"><Gift className="size-4 shrink-0" /> GIFT VOUCHER</div>
          <h2 className="voucher-title text-4xl font-bold leading-tight sm:text-5xl">Vibe code workshop.</h2>
          <p className="mt-4 max-w-md text-muted-foreground">Build your own app with Lovable. No coding experience needed — just your curiosity.</p>

          <div className="my-8 grid grid-cols-2 gap-6 border-y border-border py-6">
            <div className="min-w-0">
              <label htmlFor="gift-recipient" className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">For <PencilLine aria-hidden="true" className={preview ? "hidden" : "voucher-screen-only size-3"} /></label>
              <Input id="gift-recipient" aria-label="Recipient’s name" data-testid="voucher-recipient" placeholder="Someone special" maxLength={60} readOnly={preview} tabIndex={preview ? -1 : 0} value={recipient} onChange={(event) => setRecipient(event.target.value)} className={`voucher-inline-field ${preview ? "is-preview" : ""} mt-1 -ml-2 h-auto px-2 py-1 font-display text-xl font-semibold md:text-xl`} />
            </div>
            <div className="min-w-0">
              <label htmlFor="gift-sender" className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">With love from <PencilLine aria-hidden="true" className={preview ? "hidden" : "voucher-screen-only size-3"} /></label>
              <Input id="gift-sender" aria-label="Your name" data-testid="voucher-sender" placeholder="Your name" maxLength={60} readOnly={preview} tabIndex={preview ? -1 : 0} value={sender} onChange={(event) => setSender(event.target.value)} className={`voucher-inline-field ${preview ? "is-preview" : ""} mt-1 -ml-2 h-auto px-2 py-1 font-display text-xl font-semibold md:text-xl`} />
            </div>
          </div>
          <label htmlFor="gift-message" className="sr-only">Christmas message</label>
          <Textarea id="gift-message" aria-label="Christmas message" data-testid="voucher-message" maxLength={240} rows={3} readOnly={preview} tabIndex={preview ? -1 : 0} value={message} onChange={(event) => setMessage(event.target.value)} className={`voucher-inline-field ${preview ? "is-preview" : ""} -ml-2 min-h-24 resize-none px-2 py-1 text-lg italic [field-sizing:content]`} />

          <div className="mt-8 space-y-3 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-primary" /> Valid for any upcoming evening Vibe Code Workshop</p>
            <p className="text-muted-foreground">Your choice of date — no need to decide now.</p>
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-festive-gold bg-festive-paper p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground"><Ticket className="size-4 shrink-0 text-festive-berry" /> Voucher code</p>
            <p data-testid="voucher-code" className="mt-2 break-all font-mono text-xl font-semibold tracking-wider">{code ?? "Appears after purchase"}</p>
            <p className="mt-2 text-sm text-muted-foreground">Book your evening at <span className="font-medium text-foreground">vibecodeworkshop.ch/en/redeem</span> and enter this code.</p>
          </div>
          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground">
            {["Hands-on workshop for one person", "Pizza, beverages & Lovable credits for the evening"].map((item) => <li key={item} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</li>)}
          </ul>
          <footer className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">Provided by 58rocks GmbH · vibecodeworkshop.ch</p>
            <p className="mt-2">Valid for one seat at an upcoming Vibe Code Workshop evening session. The code can be used once and is not redeemable for cash.</p>
          </footer>
        </article>
        </div>

        <aside className="voucher-screen-only rounded-2xl border border-border bg-card p-5">
          <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">{preview ? <Eye className="mt-0.5 size-4 shrink-0 text-primary" /> : <PencilLine className="mt-0.5 size-4 shrink-0 text-primary" />} {preview ? "You’re viewing the clean voucher. Choose “Edit voucher” above the card to make changes." : "Click the recipient, sender, or message directly on the card to edit. Your changes appear exactly where they will print."}</p>
          {code ? (
            <div className="mt-5">
              <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm font-medium">Payment received — your voucher code is on the card. We’ve also emailed it to you.</p>
              <Button className="mt-3 w-full" disabled={!hydrated} onClick={() => window.print()}><Printer /> Print / Save as PDF</Button>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Choose “Save as PDF” in the print window. Your names and message stay on this device and are not saved.</p>
            </div>
          ) : purchase === "confirming" ? (
            <p role="status" className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 shrink-0 animate-spin" /> Confirming your payment…</p>
          ) : purchase === "delayed" ? (
            <p role="status" className="mt-5 text-sm text-muted-foreground">Your payment is being confirmed. Your voucher code will arrive by email in a few minutes — you can reopen this page from that email to print the card.</p>
          ) : null}
          <div className="mt-5 border-t border-border pt-5">
            <h3 className="font-semibold">How it works</h3>
            <p className="mt-1 text-sm text-muted-foreground">The voucher covers one seat at any upcoming evening workshop. The recipient enters the code when booking — no date to decide now.</p>
            <Button asChild variant="outline" className="mt-3 w-full"><Link to="/$lang/redeem" params={{ lang }}><Ticket /> Redeem a voucher</Link></Button>
            <p className="mt-2 text-xs text-muted-foreground">Questions? Email <a className="text-primary underline" href="mailto:reto@58rocks.com?subject=Workshop%20gift%20voucher">reto@58rocks.com</a>.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}