import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, MapPin, Users, Mail, Check, Download } from "lucide-react";
import lovableLogo from "@/assets/lovable-logo.png";
import expertBadge from "@/assets/lovable-expert-2026.png.asset.json";
import coachesTeamImg from "@/assets/coaches-duo-2.png.asset.json";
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

  return (
    <section className="relative px-4 sm:px-6 pt-28 pb-14 sm:pt-32 sm:pb-20 bg-background border-b border-border/60">
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-start">
        <div className="min-w-0 text-center lg:text-left">
        <img src={expertBadge.url} alt="Lovable Expert 2026" className="h-10 sm:h-12 w-auto mx-auto lg:mx-0 mb-6" />
        <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-[-0.045em] leading-[1.08] mb-5 text-foreground">
          {t("hero.title")}
          <span className="block text-primary mt-2">{t("hero.subtitle")}</span>
        </h1>

        <p className="whitespace-pre-line text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-7 leading-relaxed">
          {t("hero.descriptionBefore")}
          <a href="https://www.lovable.dev" target="_blank" rel="noopener noreferrer" className="inline-flex items-center align-middle">
            <img src={lovableLogo} alt="Lovable" className="h-3 sm:h-4 inline-block" />
          </a>
          {t("hero.descriptionAfter")}
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border/70">
          <img src={coachesTeamImg.url} alt="Reto Lämmler and Remy Blaettler at a Vibe Code Workshop" width={1200} height={750} fetchPriority="high" className="w-full aspect-[16/9] object-cover object-[center_30%]" />
        </div>
        </div>
        <div className="min-w-0 lg:pt-3">
        {/* Tabs */}
        <div className="grid w-full grid-cols-[1fr_1.6fr_2.6fr] gap-1 p-1 rounded-xl bg-muted/70 border border-border/70 mb-4">
          <button
            type="button"
            aria-pressed={activeTab === "you"}
            onClick={() => setActiveTab("you")}
            className={`min-w-0 whitespace-nowrap px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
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
            className={`min-w-0 whitespace-nowrap px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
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
            className={`flex min-w-0 whitespace-nowrap items-center justify-center gap-1 sm:gap-2 px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all ${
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
        <div className="w-full text-left">
          {activeTab === "you" ? (
            <>
              <div className="relative flex flex-col p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs">
              <div className="mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight mb-2 text-foreground">{t("hero.masterclass.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.masterclass.description")}</p>
              </div>

              <div className="grow space-y-3 mb-6 pt-5 border-t border-border/60">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Calendar className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-medium">{t("hero.masterclass.date")}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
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
                  <Users className="w-4 h-4 text-primary shrink-0" />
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
                className="w-full font-medium text-base py-5 rounded-xl"
                onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {t("hero.masterclass.cta")}
              </Button>
              </div>
            </>
          ) : activeTab === "company" ? (
            <div className="relative flex flex-col p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs">
              <div className="mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight mb-2 text-foreground">{t("hero.company.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.company.description")}</p>
              </div>

              <div className="grow space-y-3 mb-6 pt-5 border-t border-border/60">
                {[
                  "hero.company.topic1",
                  "hero.company.topic2",
                  "hero.company.topic3",
                  "hero.company.topic4",
                ].map((key) => (
                  <div key={key} className="flex items-start gap-3 text-muted-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span className="text-sm font-medium">{t(key)}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                asChild
                className="w-full font-medium text-base py-5 rounded-xl"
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
            <div className="relative flex flex-col p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-xs">
              <div className="mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight mb-2 text-foreground">{t("hero.host.title")}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t("hero.host.description")}</p>
              </div>
              <div className="grow space-y-3 mb-6 pt-5 border-t border-border/60">
                {["material", "slides", "playbook", "trainerCall"].map((key) => (
                  <div key={key} className="flex items-start gap-3 text-muted-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span className="text-sm font-medium">{t(`hero.host.${key}`)}</span>
                  </div>
                ))}
              </div>
              <Button
                size="lg"
                asChild
                className="w-full font-medium text-base py-5 rounded-xl"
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
