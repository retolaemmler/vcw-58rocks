import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ticket, Star, Users, Gift, Sparkles } from "lucide-react";
import NewsletterSignup from "@/components/NewsletterSignup";
import { useLocation } from "@/lib/router-compat";
import { buildTicketCheckoutUrl, readAttribution } from "@/lib/attribution";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/aFa3cvg0tfW55qk5tCfIs0n";

const tierDefs = [
  { key: "early", price: "299", highlight: true, soldOut: false },
  { key: "regular", price: "349", highlight: false, soldOut: false },
  { key: "late", price: "399", highlight: false, soldOut: false },
];

const PricingSection = () => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const { lang = "en" } = useParams({ strict: false });
  const location = useLocation();
  const [checkoutUrl, setCheckoutUrl] = useState(STRIPE_PAYMENT_LINK);

  useEffect(() => {
    setCheckoutUrl(buildTicketCheckoutUrl(STRIPE_PAYMENT_LINK, readAttribution(location.search)));
  }, [location.search]);

  return (
    <section id="pricing" className="py-14 sm:py-16 px-4 sm:px-6 bg-section-alt border-t border-border/60">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mb-4 text-primary">
          <span className="text-primary">{t("pricing.titleHighlight")}</span>{t("pricing.titlePost")}
        </h2>
        <p className="text-muted-foreground mb-12">
          {t("pricing.intro")} <span className="font-semibold text-foreground">CHF 399</span>
        </p>

        <div className="grid sm:grid-cols-3 gap-6 mb-10">
          {tierDefs.map((tier) =>
          <div
            key={tier.key}
            className={`relative rounded-xl p-6 border shadow-xs transition-all ${
            tier.soldOut
            ? "bg-muted/50 border-border/30 opacity-60"
            : tier.highlight
            ? "bg-foreground text-background border-foreground"
            : "bg-card border-border/70"}`
            }>

              {tier.soldOut &&
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-destructive text-destructive-foreground shadow-lg px-3 animate-pulse border-0">
                    {t("pricing.soldOut")}
                  </Badge>
                </div>
            }
              {tier.highlight &&
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground border-0 px-3">
                    <Star className="w-3 h-3 mr-1" /> {t("pricing.bestDeal")}
                  </Badge>
                </div>
            }
              <h3 className={`font-display font-semibold text-lg mb-1 ${tier.soldOut ? "line-through" : ""}`}>
                {t(`pricing.tiers.${tier.key}.name`)}
              </h3>
              <p className={`text-sm mb-4 ${tier.soldOut ? "line-through text-muted-foreground" : tier.highlight ? "text-background/80" : "text-muted-foreground"}`}>
                {t(`pricing.tiers.${tier.key}.discount`)}
              </p>
              <p className={`font-display text-4xl font-bold mb-1 ${tier.soldOut ? "line-through" : ""}`}>
                CHF {tier.price}
              </p>
              <p className={`text-xs ${tier.soldOut ? "text-muted-foreground" : tier.highlight ? "text-background/70" : "text-muted-foreground"}`}>
                {t("pricing.perPerson")}
              </p>
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground mb-8 max-w-xl mx-auto">{t("pricing.includes")}</p>

        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button
              size="lg"
              className="font-medium text-base px-8 py-5 rounded-xl"
              asChild>
              <a href={checkoutUrl} onClick={() => {
                // Keepalive sends the click even while the browser leaves for
                // Stripe; measurement failures must never block buying a ticket.
                void fetch("/api/ticket-checkout", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ language: lang === "de" ? "de" : "en" }),
                  keepalive: true,
                }).catch(() => {});
              }}>
                <Sparkles className="w-5 h-5 mr-2" />
                {t("pricing.cta")}
              </a>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{t("pricing.limited")}</p>
          <Link to="/$lang/redeem" params={{ lang }} className="text-sm font-medium text-primary underline underline-offset-4">{t("pricing.redeem")}</Link>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("hero.notifyTitle")}</DialogTitle>
            <DialogDescription>{t("hero.notifyDesc")}</DialogDescription>
          </DialogHeader>
          <NewsletterSignup variant="light" />
        </DialogContent>
      </Dialog>
    </section>);

};

export default PricingSection;