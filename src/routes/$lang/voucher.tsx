import { useState } from "react";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { Gift, TreePine, Snowflake, Printer, ArrowLeft, Check, CalendarDays, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const title = "Christmas Gift Voucher — Vibe Code Workshop";
const description = "Give an evening of creativity: personalize and print a Christmas gift card for any upcoming Vibe Code Workshop, by 58rocks GmbH. Let the recipient choose the date.";

export const Route = createFileRoute("/$lang/voucher")({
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
  const [message, setMessage] = useState("Merry Christmas! Here’s an evening to bring your ideas to life.");

  return (
    <main className="voucher-page min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="voucher-screen-only mx-auto max-w-6xl">
        <Link to="/$lang" params={{ lang }} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to the workshop
        </Link>
        <header className="mb-10 mt-10 max-w-2xl">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Snowflake className="size-4" /> A Christmas gift with a future</p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Give an evening.<br /><span className="text-festive-berry">Unwrap a new skill.</span></h1>
          <p className="mt-4 text-lg text-muted-foreground">A hands-on evening to turn an idea into a real app. Valid for any upcoming workshop — let the recipient choose the date. Personalize your gift card, then print it or save it as a PDF.</p>
        </header>
      </div>

      <div className="voucher-layout mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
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
          <div className="flex items-center justify-between gap-4">
            <p className="font-display text-sm font-semibold tracking-wide">VIBE CODE WORKSHOP</p>
            <Snowflake aria-hidden="true" className="size-6 shrink-0 text-festive-gold" />
          </div>
          <div className="my-9 inline-flex items-center gap-2 rounded-full border border-festive-gold/40 bg-festive-paper px-4 py-2 text-xs font-semibold uppercase tracking-widest text-festive-berry"><Gift className="size-4 shrink-0" /> Christmas gift voucher</div>
          <h2 className="voucher-title text-4xl font-bold leading-tight sm:text-5xl">An evening of<br /><span className="text-primary">possibilities.</span></h2>
          <p className="mt-4 max-w-md text-muted-foreground">Build your own app with Lovable. No coding experience needed — just your curiosity.</p>

          <div className="my-8 grid grid-cols-2 gap-6 border-y border-border py-6">
            <div className="min-w-0"><p className="text-xs uppercase tracking-widest text-muted-foreground">For</p><p data-testid="voucher-recipient" className="mt-2 break-words font-display text-xl font-semibold">{recipient.trim() || "Someone special"}</p></div>
            <div className="min-w-0"><p className="text-xs uppercase tracking-widest text-muted-foreground">With love from</p><p data-testid="voucher-sender" className="mt-2 break-words font-display text-xl font-semibold">{sender.trim() || "Your name"}</p></div>
          </div>
          <p data-testid="voucher-message" className="whitespace-pre-wrap break-words text-lg italic">{message}</p>

          <div className="mt-8 space-y-3 text-sm">
            <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-primary" /> Valid for any upcoming Vibe Code Workshop</p>
            <p className="text-muted-foreground">Your choice of date — no need to decide now.</p>
            <p className="flex items-start gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-primary" /><span>To arrange your workshop, contact <a className="text-primary underline" href="mailto:reto@58rocks.com?subject=Redeem%20Christmas%20workshop%20gift">reto@58rocks.com</a>.</span></p>
          </div>
          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground">
            {["Hands-on workshop for one person", "Pizza, beverages & Lovable credits for the evening"].map((item) => <li key={item} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</li>)}
          </ul>
          <footer className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">Provided by 58rocks GmbH · vibecodeworkshop.ch</p>
            <p className="mt-2">Gift card only — not a ticket or proof of payment. Workshop admission requires a separately purchased ticket for your chosen date. Contact us to arrange it.</p>
          </footer>
        </article>

        <aside className="voucher-screen-only rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold">Make it personal</h2>
          <div className="mt-6 space-y-5">
            <div><label htmlFor="gift-recipient" className="mb-2 block text-sm font-medium">Recipient’s name</label><Input id="gift-recipient" placeholder="Who is it for?" maxLength={60} value={recipient} onChange={(event) => setRecipient(event.target.value)} /></div>
            <div><label htmlFor="gift-sender" className="mb-2 block text-sm font-medium">Your name</label><Input id="gift-sender" placeholder="Who is it from?" maxLength={60} value={sender} onChange={(event) => setSender(event.target.value)} /></div>
            <div><label htmlFor="gift-message" className="mb-2 block text-sm font-medium">Christmas message</label><Textarea id="gift-message" maxLength={240} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} /></div>
          </div>
          <Button className="mt-6 w-full" disabled={!hydrated} onClick={() => window.print()}><Printer /> Print / Save as PDF</Button>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Choose “Save as PDF” in the print window. Your names and message stay on this page and are not saved.</p>
          <div className="mt-6 border-t border-border pt-6">
            <h3 className="font-semibold">Choose the date later</h3>
            <p className="mt-2 text-sm text-muted-foreground">The recipient can choose any upcoming workshop. Contact us to arrange the gift and ticket for their preferred date. Printing this card does not reserve a place.</p>
            <Button asChild variant="outline" className="mt-4 w-full"><a href="mailto:reto@58rocks.com?subject=Christmas%20workshop%20gift"><Mail /> Arrange a workshop gift</a></Button>
          </div>
        </aside>
      </div>
    </main>
  );
}