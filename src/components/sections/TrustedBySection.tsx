import { useTranslation } from "react-i18next";
import raiffeisenLogo from "@/assets/raiffeisen-logo.png.asset.json";
import trekksoftLogo from "@/assets/trekksoft-logo.png.asset.json";
import humaticaLogo from "@/assets/humatica-logo.png.asset.json";
import startupsLogo from "@/assets/startups-logo.svg.asset.json";
import zugerbergLogo from "@/assets/zugerberg_logo.svg.asset.json";
import bischoffLogo from "@/assets/bischoff-logo.svg";
import celerotonLogo from "@/assets/celeroton-logo.svg.asset.json";

interface TrustedBySectionProps {
  isVisible: boolean;
}

const logos = [
  { src: raiffeisenLogo.url, alt: "Raiffeisen", width: 1280, height: 188, className: "scale-[0.9]" },
  { src: trekksoftLogo.url, alt: "TrekkSoft", width: 1600, height: 338 },
  { src: humaticaLogo.url, alt: "Humatica", width: 546, height: 312, className: "scale-[2.1]" },
  { src: startupsLogo.url, alt: "Startups.ch", width: 300, height: 50 },
  { src: zugerbergLogo.url, alt: "Zugerberg Finanz", width: 300, height: 26, className: "scale-[1.3]" },
  { src: bischoffLogo, alt: "Bischoff AG", width: 119, height: 41, className: "scale-[0.85]" },
  { src: celerotonLogo.url, alt: "Celeroton", width: 346, height: 54 },
];

const TrustedBySection = ({ isVisible }: TrustedBySectionProps) => {
  const { t } = useTranslation();

  if (!isVisible) return null;

  return (
    <section className="py-12 sm:py-16 px-4 bg-background animate-fade-up border-b border-border/50">
      <div className="max-w-5xl mx-auto">
        <p className="text-xs sm:text-sm font-semibold tracking-[0.2em] text-center text-muted-foreground uppercase mb-8 sm:mb-10">
          {t("hero.trustedBy.title")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((logo) => (
            <div
              key={logo.alt}
              className="flex items-center justify-center h-10 md:h-12 w-32 md:w-40"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
                loading="lazy"
                className={`h-auto w-auto max-h-full max-w-full object-contain grayscale opacity-70 hover:opacity-100 hover:grayscale-0 transition ${logo.className ?? ""}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedBySection;
