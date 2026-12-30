import { Quote, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "react-i18next";
import imgMarioFaeh from "@/assets/testimonial-MarioFaeh.webp.asset.json";
import imgDaveLieber from "@/assets/testimonial-DaveLieber.webp.asset.json";
import imgAhmetSakali from "@/assets/testimonial-AhmetSakali.webp.asset.json";
import imgLukasKarrer from "@/assets/testimonial-LukasKarrer.webp.asset.json";
import imgMarcoLustenberger from "@/assets/testimonial-MarcoLustenberger.webp.asset.json";
import imgMattiaPiccoli from "@/assets/testimonial-MattiaPiccoli.webp.asset.json";
import imgSilvioHoldener from "@/assets/testimonial-SilvioHoldener.webp.asset.json";
import imgClaudiaDietschi from "@/assets/testimonial-ClaudiaDietschi.webp.asset.json";

type Testimonial = {
  slug: string;
  name: string;
  quote: string;
  image: string;
  initials: string;
  linkedin: string;
  linkedinPost?: string;
};

const testimonials: Testimonial[] = [
  {
    slug: "mario",
    name: "Mario Fäh",
    image: imgMarioFaeh.url,
    initials: "MF",
    linkedin: "https://linkedin.com/in/mariofaeh",
    linkedinPost:
      "https://www.linkedin.com/posts/mariofaeh_%F0%9D%97%A0%F0%9D%97%BC%F0%9D%98%80%F0%9D%98%81-%F0%9D%97%BD%F0%9D%97%B2%F0%9D%97%BC%F0%9D%97%BD%F0%9D%97%B9%F0%9D%97%B2-%F0%9D%97%AE%F0%9D%97%BF%F0%9D%97%B2-%F0%9D%98%80%F0%9D%98%81%F0%9D%97%B6%F0%9D%97%B9%F0%9D%97%B9-%F0%9D%97%BD%F0%9D%97%B9%F0%9D%97%AE%F0%9D%97%BB%F0%9D%97%BB%F0%9D%97%B6%F0%9D%97%BB%F0%9D%97%B4-ugcPost-7453172832194228225-ae_u/",
    quote:
      "I went from never touching AI coding to building a custom marketing automation tool in a day. It was surprising to see how Lovable handled the email integrations and customer data so quickly.",
  },
  {
    slug: "dave",
    name: "Dave Lieber",
    image: imgDaveLieber.url,
    initials: "DL",
    linkedin: "https://linkedin.com/in/dave-lieber-12220b3",
    quote:
      "Genuinely great working atmosphere that made it easy to engage, learn, and try things out.",
  },
  {
    slug: "ahmet",
    name: "Ahmet Sakali",
    image: imgAhmetSakali.url,
    initials: "AS",
    linkedin: "https://linkedin.com/in/ahmet-sakali-94aa9ab3",
    quote:
      "Yes, it works. You have something in mind and with easy efforts you will get a nice outcome.",
  },
  {
    slug: "lukas",
    name: "Lukas Karrer",
    image: imgLukasKarrer.url,
    initials: "LK",
    linkedin: "https://linkedin.com/in/karrerlukas",
    quote:
      "I came in with just a rough idea and left with a working solar calculator linked to our CRM in a day. Seeing how Lovable actually builds complex API integrations shifted my whole perspective on what I can create myself.",
  },
  {
    slug: "marco",
    name: "Marco Lustenberger",
    image: imgMarcoLustenberger.url,
    initials: "ML",
    linkedin: "https://linkedin.com/in/marco-lustenberger-24259565",
    quote:
      "Reto and Valentin really helped us dive into using these tools quickly and getting quick results. I also liked the advice on what types of projects work well and where more caution is advised. Seeing all of the ideas that others come up with was also fascinating.",
  },
  {
    slug: "mattia",
    name: "Mattia Piccoli",
    image: imgMattiaPiccoli.url,
    initials: "MP",
    linkedin: "https://linkedin.com/in/mattiapiccoli",
    quote:
      "I showed up with nothing and finished the day with a functional web app. It is wild how much I actually got done using Lovable in a single day.",
  },
  {
    slug: "silvio",
    name: "Silvio Holdener",
    image: imgSilvioHoldener.url,
    initials: "SH",
    linkedin: "https://linkedin.com/in/silvio-holdener-456479b8",
    quote: "Turned an idea into something real — in just one day.",
  },
  {
    slug: "claudia",
    name: "Claudia Dietschi",
    image: imgClaudiaDietschi.url,
    initials: "CD",
    linkedin: "https://www.linkedin.com/in/claudiadietschi/",
    quote:
      "I loved seeing how easy it is to build an app with no line of code written. It was helpful to have the time blocked and the pressure to get it done in a day. It was great to have assistance by the coaches in moments where I would typically get blocked.",
  },
];

const TestimonialsSection = () => {
  const { t } = useTranslation();
  return (
    <section id="testimonials" className="py-14 sm:py-16 px-4 sm:px-6 bg-section-alt scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm font-medium text-primary uppercase tracking-widest mb-3">
            {t("testimonials.eyebrow")}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mb-4 text-primary">
            {t("testimonials.title")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("testimonials.intro")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Participant testimonials">
          {testimonials.map((t) => (
            <article
              key={t.slug}
              className="group relative bg-background border border-border rounded-2xl p-6 shadow-xs transition-colors"
            >
              <Quote className="w-7 h-7 text-primary/30 mb-3" />
              <p className="text-foreground leading-relaxed mb-5">
                &ldquo;{t.quote}&rdquo;
              </p>
              {t.linkedinPost && (
                <a
                  href={t.linkedinPost}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mb-5 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  Read more on LinkedIn
                </a>
              )}
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={t.image} alt={t.name} />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                    {t.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <a
                    href={t.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-primary transition-colors leading-tight"
                  >
                    <span className="font-semibold">{t.name}</span>
                    {t.name === "Dave Lieber" && (
                      <span className="font-normal">, Managing Director at TestingTime</span>
                    )}
                    {t.name === "Ahmet Sakali" && (
                      <span className="font-normal">, Senior Account Manager at TestingTime</span>
                    )}
                    {t.name === "Lukas Karrer" && (
                      <span className="font-normal">, CDO at Helion Energy</span>
                    )}
                    {t.name === "Marco Lustenberger" && (
                      <span className="font-normal">, Group CFO at Trekksoft Group</span>
                    )}
                    {t.name === "Mario Fäh" && (
                      <span className="font-normal">, CMO at Roaringten</span>
                    )}
                    {t.name === "Mattia Piccoli" && (
                      <span className="font-normal">, CMO at Nexus Group Holding</span>
                    )}
                    {t.name === "Silvio Holdener" && (
                      <span className="font-normal">, Senior Business Development Manager at SIX</span>
                    )}
                    {t.name === "Claudia Dietschi" && (
                      <span className="font-normal">, Account Executive at ServiceNow</span>
                    )}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;