import { Globe, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "@/lib/router-compat";

const FooterSection = () => {
  const { t, i18n } = useTranslation();
  return (
    <footer className="py-10 px-4 sm:px-6 bg-foreground text-primary-foreground">
      <div className="max-w-5xl mx-auto">
        <div className="grid sm:grid-cols-2 gap-8 mb-7">
          <div>
            <h3 className="font-display font-semibold text-base mb-3">Vibe Code Workshop</h3>
            <p className="text-primary-foreground/60 text-sm leading-relaxed">
              58rocks GmbH<br />
              Letzigraben 102<br />
              8047 Zürich
            </p>
          </div>
          <div>
            <h3 className="font-display font-semibold text-base mb-3">{t("footer.links")}</h3>
            <div className="space-y-2 text-sm">
              <a href="https://vibecodefest.ch" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Globe className="w-4 h-4" /> vibecodefest.ch
              </a>
              <a href="https://vibehunt.me" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Globe className="w-4 h-4" /> vibehunt.me
              </a>
              <Link to={`/${i18n.language || "en"}/admin`} className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Lock className="w-4 h-4" /> {t("nav.internal")}
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 pt-5 text-center text-xs text-primary-foreground/40">
          {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
};
export default FooterSection;