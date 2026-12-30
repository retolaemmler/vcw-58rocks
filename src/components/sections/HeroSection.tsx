import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, MapPin, User, Users, Presentation, Mail, Check, Download, Gift } from "lucide-react";
import lovableLogo from "@/assets/lovable-logo.png";
import expertBadge from "@/assets/lovable-expert-2026.png.asset.json";
import coachesTeamImg from "@/assets/coaches-duo-2-1200.webp.asset.json";
import coachesTeamImgSmall from "@/assets/coaches-duo-2-800.webp.asset.json";
import workshopHandsOn from "@/assets/workshop-hands-on-1200.webp.asset.json";
import workshopHandsOnSmall from "@/assets/workshop-hands-on-800.webp.asset.json";
import workshopTimberRoom from "@/assets/workshop-timber-room-1200.webp.asset.json";
import workshopTimberRoomSmall from "@/assets/workshop-timber-room-800.webp.asset.json";
import workshopPresentation from "@/assets/workshop-presentation-1200.webp.asset.json";
import workshopPresentationSmall from "@/assets/workshop-presentation-800.webp.asset.json";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, type CarouselApi } from "@/components/ui/carousel";
import flyerPdf from "@/assets/Vibe_Coding_Workshop_Flyer.pdf.asset.json";
import WaitlistSignup from "@/components/NewsletterSignup";
import { Link } from "@/lib/router-compat";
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
  const { t, i18n } = useTranslation();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!motion.matches);
    const onChange = () => { if (motion.matches) setPlaying(false); };
    motion.addEventListener("change", onChange);
    return () => motion.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!carouselApi || !playing) return;
    const timer = window.setInterval(() => carouselApi.scrollNext(), 6000);
    const onInteraction = () => setPlaying(false);
    carouselApi.on("pointerDown", onInteraction);
    return () => {
      window.clearInterval(timer);
      carouselApi.off("pointerDown", onInteraction);
    };
  }, [carouselApi, playing]);
  const german = i18n.language.startsWith("de");
  const photos = [
    { url: coachesTeamImg.url, small: coachesTeamImgSmall.url, alt: "Reto Lämmler and Remy Blaettler at a Vibe Code Workshop", position: "object-[center_30%]" },
    { url: workshopHandsOn.url, small: workshopHandsOnSmall.url, alt: german ? "Teilnehmende bauen Apps im Workshop" : "Participants building apps during the workshop", position: "object-center" },
    { url: workshopTimberRoom.url, small: workshopTimberRoomSmall.url, alt: german ? "Workshop in einem Raum mit Holzbalken" : "Workshop in a timber-beamed room", position: "object-center" },
    { url: workshopPresentation.url, small: workshopPresentationSmall.url, alt: german ? "Reto Lämmler präsentiert die Organisatoren auf einem grossen Bildschirm" : "Reto Lämmler presenting the workshop organizers on a large screen", position: "object-center" },
  ];

  return (
    <section className="relative px-4 sm:px-6 pt-28 pb-14 sm:pt-32 sm:pb-20 bg-background border-b border-border/60">
      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center">
        <div className="w-full min-w-0">
        <img src={expertBadge.url} alt="Lovable Expert 2026" width={363} height={176} className="h-10 sm:h-12 w-auto mx-auto mb-6" />
        <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-semibold tracking-[-0.045em] leading-[1.08] mb-5 text-foreground">
          {t("hero.title")}
          <span className="block text-primary mt-2">{t("hero.subtitle")}</span>
        </h1>

        <p className="whitespace-pre-line text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-7 leading-relaxed">
          {t("hero.descriptionBefore")}
          <a href="https://www.lovable.dev" target="_blank" rel="noopener noreferrer" className="inline-flex items-center align-middle">
            <img src={lovableLogo} alt="Lovable" width={644} height={110} className="h-2.5 sm:h-3 w-auto inline-block" />
          </a>
          {t("hero.descriptionAfter")}
        </p>

        <Carousel opts={{ loop: true }} setApi={setCarouselApi} aria-label={german ? "Workshop-Fotos" : "Workshop photos"} className="mt-8">
          <div className="group/photo relative overflow-hidden rounded-2xl border border-border/70">
            <CarouselContent>
              {photos.map((photo, index) => (
                <CarouselItem key={photo.url} aria-label={`${index + 1} / ${photos.length}`}>
                  <img src={photo.url} srcSet={`${photo.small} 800w, ${photo.url} 1200w`} sizes="(min-width: 832px) 768px, 100vw" alt={photo.alt} width={1200} height={675} fetchPriority={index === 0 ? "high" : "low"} className={`w-full aspect-[16/9] object-cover ${photo.position}`} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious aria-label={german ? "Vorheriges Foto" : "Previous photo"} onClick={() => { setPlaying(false); carouselApi?.scrollPrev(); }} className="left-3 sm:left-4 h-10 w-10 bg-transparent border-background/80 text-background group-hover/photo:bg-background group-hover/photo:border-border group-hover/photo:text-foreground group-focus-within/photo:bg-background group-focus-within/photo:text-foreground hover:bg-background hover:text-foreground transition-colors" />
            <CarouselNext aria-label={german ? "Nächstes Foto" : "Next photo"} onClick={() => { setPlaying(false); carouselApi?.scrollNext(); }} className="right-3 sm:right-4 h-10 w-10 bg-transparent border-background/80 text-background group-hover/photo:bg-background group-hover/photo:border-border group-hover/photo:text-foreground group-focus-within/photo:bg-background group-focus-within/photo:text-foreground hover:bg-background hover:text-foreground transition-colors" />
          </div>
        </Carousel>
        </div>
        <div className="w-full min-w-0 mt-10 overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        {/* Tabs */}
        <div className="grid w-full grid-cols-3 gap-1 pt-0 pb-0 bg-muted/60">
          <button
            type="button"
            aria-pressed={activeTab === "you"}
            onClick={() => setActiveTab("you")}
            className={`flex min-w-0 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-normal sm:whitespace-nowrap px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
              activeTab === "you"
                ? "bg-card text-foreground border border-t-0 border-b-0 border-l-0 border-border rounded-b-none rounded-tl-none"
                : "text-muted-foreground hover:text-foreground border border-b-0 border-l-0 border-transparent"
            }`}
          >
            <User aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("hero.tabs.you")}</span>
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "company"}
            onClick={() => setActiveTab("company")}
            className={`flex min-w-0 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-normal sm:whitespace-nowrap px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
              activeTab === "company"
                ? "bg-card text-foreground border-x border-t-0 border-b-0 border-border rounded-b-none"
                : "text-muted-foreground hover:text-foreground border-x border-transparent"
            }`}
          >
            <Users aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("hero.tabs.company")}</span>
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "host"}
            onClick={() => setActiveTab("host")}
            className={`flex min-w-0 flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-normal sm:whitespace-nowrap px-1.5 sm:px-3 py-2.5 rounded-lg text-[clamp(11px,3.32vw,13px)] max-[359px]:text-[10px] sm:text-sm font-semibold transition-all text-center ${
              activeTab === "host"
                ? "bg-card text-foreground border border-t-0 border-b-0 border-r-0 border-border rounded-b-none rounded-tr-none"
                : "text-muted-foreground hover:text-foreground border border-b-0 border-r-0 border-transparent"
            }`}
          >
            <Presentation aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("hero.tabs.host")}</span>
          </button>
        </div>

        {/* Workshop card */}
        <div className="w-full text-left">
          {activeTab === "you" ? (
            <>
              <div className="relative flex flex-col p-6 sm:p-7">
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
              <Link
                to={`/${i18n.language || "en"}/voucher`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-6 py-4 text-base font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/10"
              >
                <Gift className="w-5 h-5" />
                {t("hero.masterclass.giftCta")}
              </Link>
              </div>
            </>
          ) : activeTab === "company" ? (
            <div className="relative flex flex-col p-6 sm:p-7">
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
            <div className="relative flex flex-col p-6 sm:p-7">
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
