import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, MapPin, Users, Mail, Check, Download, Gift, ArrowRight } from "lucide-react";
import lovableLogo from "@/assets/lovable-logo.png";
import expertBadge from "@/assets/lovable-expert-2026.png.asset.json";
import flyerPdf from "@/assets/Vibe_Coding_Workshop_Flyer.pdf.asset.json";
import WaitlistSignup from "@/components/NewsletterSignup";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface HeroSectionProps {
  activeTab: "you" | "company" | "host";
  setActiveTab: (tab: "you" | "company" | "host") => void;
}

const HeroSection = ({ activeTab, setActiveTab }: HeroSectionProps) => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const { lang = "en" } = useParams({ strict: false });

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 pt-24 pb-8 bg-background">
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <img src={expertBadge.url} alt="Lovable Expert 2026" className="h-14 sm:h-16 w-auto mx-auto mb-6" />
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6 text-foreground">
          {t("hero.title")}
          <span className="block gradient-text mt-2">{t("hero.subtitle")}</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-tight">
          {t("hero.descriptionBefore")}
          <a href="https://www.lovable.dev" target="_blank" rel="noopener noreferrer" className="inline-flex items-center align-middle">
            <img src={lovableLogo} alt="Lovable.dev" className="h-3 sm:h-4 inline-block" />
          </a>
          {t("hero.descriptionAfter")}
        </p>

        {/* Tabs */}
        <div className="grid w-full max-w-full grid-cols-[1fr_1.6fr_2.6fr] gap-1 p-1 rounded-2xl bg-muted border border-border mb-6 sm:inline-flex sm:w-auto sm:gap-0">
          <button
            type="button"
            aria-pressed={activeTab === "you"}
            onClick={() => setActiveTab("you")}
            className={`min-w-0 whitespace-nowrap px-1.5 sm:px-6 py-2.5 rounded-xl text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
              activeTab === "you"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("hero.tabs.you")}
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "company"}
            onClick={() => setActiveTab("company")}
            className={`min-w-0 whitespace-nowrap px-1.5 sm:px-6 py-2.5 rounded-xl text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
              activeTab === "company"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("hero.tabs.company")}
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "host"}
            onClick={() => setActiveTab("host")}
            className={`flex min-w-0 whitespace-nowrap items-center justify-center gap-1 sm:gap-2 px-1.5 sm:px-6 py-2.5 rounded-xl text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all ${
              activeTab === "host"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("hero.tabs.host")}
            <span className="inline-flex shrink-0 items-center px-1 sm:px-1.5 py-0.5 rounded-sm text-[8px] sm:text-[10px] font-bold bg-destructive text-destructive-foreground leading-none">
              New
            </span>
          </button>
        </div>

        {/* Workshop card */}
        <div className="w-full max-w-2xl mx-auto text-left">
          {activeTab === "you" ? (
            <>
              <Link
                to="/$lang/voucher"
                params={{ lang }}
                className="voucher-callout group mb-6 flex w-full flex-col gap-4 rounded-2xl border-2 p-5 text-left shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-festive-berry text-primary-foreground shadow-sm">
                    <Gift className="size-6" />
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-foreground">
                      {t("hero.masterclass.voucher")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t("hero.masterclass.voucherSubtitle")}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-festive-evergreen px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors group-hover:opacity-95">
                  {t("hero.masterclass.voucherCta")}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>

              <div className="relative flex flex-col p-6 rounded-3xl border-2 border-purple/20 bg-card shadow-xl shadow-purple/5 transition-transform hover:-translate-y-1">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold mb-2 text-foreground">{t("hero.masterclass.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.masterclass.description")}</p>
              </div>

              <div className="grow space-y-3 mb-8">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Calendar className="w-4 h-4 text-accent shrink-0" />
                  <span className="text-sm font-medium">{t("hero.masterclass.date")}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Z%C3%BCrich"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium hover:text-primary hover:underline underline-offset-4"
                  >
                    {t("hero.masterclass.location")}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Users className="w-4 h-4 text-accent shrink-0" />
                  <span className="text-sm font-medium">{t("hero.masterclass.capacity")}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="text-sm text-primary hover:underline underline-offset-4 font-medium text-left"
                >
                  {t("hero.masterclass.dateNote")}
                </button>
              </div>

              <Button
                size="lg"
                className="w-full gradient-bg text-white font-semibold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
                onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {t("hero.masterclass.cta")}
              </Button>
              </div>
            </>
          ) : activeTab === "company" ? (
            <div className="relative flex flex-col p-6 rounded-3xl border-2 border-purple/20 bg-card shadow-xl shadow-purple/5 transition-transform hover:-translate-y-1">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold mb-2 text-foreground">{t("hero.company.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.company.description")}</p>
              </div>

              <div className="grow space-y-3 mb-8">
                {[
                  "hero.company.topic1",
                  "hero.company.topic2",
                  "hero.company.topic3",
                  "hero.company.topic4",
                ].map((key) => (
                  <div key={key} className="flex items-start gap-3 text-muted-foreground">
                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span className="text-sm font-medium">{t(key)}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                asChild
                className="w-full gradient-bg text-white font-semibold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <a href="mailto:reto@58rocks.com?subject=Company%20Workshop%20Inquiry">
                  <Mail className="w-5 h-5 mr-2" />
                  {t("hero.company.cta")}
                </a>
              </Button>
              <a
                  href={flyerPdf.url}
                  download
                  className="inline-flex items-center justify-center gap-1.5 mt-4 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {t("hero.company.flyer")}
              </a>
            </div>
          ) : (
            <div className="relative flex flex-col p-6 rounded-3xl border-2 border-purple/20 bg-card shadow-xl shadow-purple/5 transition-transform hover:-translate-y-1">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold mb-2 text-foreground">{t("hero.host.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.host.description")}</p>
              </div>
              <div className="grow space-y-3 mb-8">
                {["material", "slides", "playbook", "trainerCall"].map((key) => (
                  <div key={key} className="flex items-start gap-3 text-muted-foreground">
                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span className="text-sm font-medium">{t(`hero.host.${key}`)}</span>
                  </div>
                ))}
              </div>
              <Button
                size="lg"
                asChild
                className="w-full gradient-bg text-white font-semibold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <a href="mailto:reto@58rocks.com?subject=Workshop%20Licensing%20Inquiry">
                  <Mail className="w-5 h-5 mr-2" />
                  {t("hero.host.cta")}
                </a>
              </Button>
            </div>
          )}

        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("hero.notifyTitle")}</DialogTitle>
            <DialogDescription>{t("hero.notifyDesc")}</DialogDescription>
          </DialogHeader>
          <WaitlistSignup variant="light" />
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default HeroSection;
