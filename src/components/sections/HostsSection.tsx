import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Linkedin } from "lucide-react";
import { useTranslation } from "react-i18next";
import retoImg from "@/assets/Reto-avatar.webp";
import remyImg from "@/assets/Remy-avatar.webp";

const coaches = [
  { name: "Reto Lämmler", roleKey: "reto", initials: "RL", image: retoImg, linkedin: "https://www.linkedin.com/in/rlaemmler/", ambassador: true },
  { name: "Remy Blaettler", roleKey: "remy", initials: "RB", image: remyImg, linkedin: "https://www.linkedin.com/in/remyblaettler/", ambassador: true },
];

const HostsSection = () => {
  const { t } = useTranslation();
  return (
    <section id="coaches" className="py-14 sm:py-16 px-4 sm:px-6 bg-section-alt">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mb-4 text-primary">
          {t("coaches.titlePre")}<span className="text-primary">{t("coaches.titleHighlight")}</span>
        </h2>
        <p className="text-muted-foreground mb-8">{t("coaches.intro")}</p>

        <div className="grid sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
          {coaches.map((host) => (
            <div
              key={host.name}
              className="bg-card rounded-2xl p-6 border border-border/70"
            >
              <Avatar className="w-16 h-16 mx-auto mb-4">
                <AvatarImage src={host.image} alt={host.name} className="object-cover" />
                <AvatarFallback className="bg-primary text-primary-foreground font-display text-xl font-bold">
                  {host.initials}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-display font-semibold text-lg">{host.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t(`coaches.roles.${host.roleKey}`)}</p>
              <p className="text-sm text-muted-foreground leading-relaxed mt-4">{t(`coaches.bios.${host.roleKey}`)}</p>
              <div className="flex flex-col items-center gap-2 mt-2">
                {host.ambassador && (
                  <Badge className="px-3 py-1 bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 text-xs">
                    {t("coaches.ambassador")}
                  </Badge>
                )}
                <a href={host.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:text-primary/80 text-sm transition-colors">
                  <Linkedin className="w-4 h-4" />
                  LinkedIn
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HostsSection;
