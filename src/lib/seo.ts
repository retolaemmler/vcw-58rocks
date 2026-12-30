// Search and share metadata for the public pages. The event facts here must match
// hero.masterclass in src/i18n/locales/*.ts and the tiers in PricingSection: update
// them together (and public/llms.txt) when the next evening date rolls over.
export const SITE_URL = "https://vibecodeworkshop.ch";
export const SHARE_IMAGE = `${SITE_URL}/vcw-logo.png`;

export type Locale = "en" | "de";
export const toLocale = (lang: string): Locale => (lang === "de" ? "de" : "en");

const ORGANIZER = { "@type": "Organization", name: "58rocks GmbH", url: SITE_URL };

const NEXT_EVENT = {
  startDate: "2027-01-27T17:00:00+01:00",
  endDate: "2027-01-27T21:00:00+01:00",
  lowPrice: "299",
  highPrice: "399",
};

export const HOME_META = {
  en: {
    title: "Vibe Code Workshop — Build a Real Web App in One Evening",
    description:
      "Build a real web app in one evening with Lovable.dev — no coding experience required. A 58rocks GmbH hands-on bootcamp in Zürich, Wednesday, January 27, 2027, 17:00–21:00.",
  },
  de: {
    title: "Vibe Code Workshop — Baue eine App an einem Abend",
    description:
      "Baue an einem Abend eine echte Web-App mit Lovable.dev — ganz ohne Programmiererfahrung. Hands-on Workshop von 58rocks GmbH in Zürich, Mittwoch, 27. Januar 2027, 17:00–21:00 Uhr.",
  },
} as const;

export const TEAM_META = {
  en: {
    title: "Team Workshop for Companies — Vibe Code Workshop",
    description:
      "A tailored Vibe Code Workshop for your team of 6–20 people: on-site or remote, 2–3 coaches, on your preferred date. Or license the workshop and host it yourself.",
  },
  de: {
    title: "Team-Workshop für Unternehmen — Vibe Code Workshop",
    description:
      "Ein massgeschneiderter Vibe Code Workshop für dein Team mit 6–20 Personen: vor Ort oder remote, 2–3 Coaches, an deinem Wunschtermin. Oder lizenziere den Workshop und führe ihn selbst durch.",
  },
} as const;

/** Head tags for a public page: unique title/description, self-referencing canonical and og:url. */
export function pageHead(path: string, meta: { title: string; description: string }) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title: meta.title },
      { name: "description", content: meta.description },
      { property: "og:title", content: meta.title },
      { property: "og:description", content: meta.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: meta.title },
      { name: "twitter:description", content: meta.description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/** WebSite, Organization and Event structured data for the homepage. */
export function homeStructuredData(locale: Locale) {
  const url = `${SITE_URL}/${locale}`;
  const { title, description } = HOME_META[locale];
  return [
    { "@context": "https://schema.org", "@type": "WebSite", name: "Vibe Code Workshop", url: SITE_URL, inLanguage: locale },
    { "@context": "https://schema.org", ...ORGANIZER, logo: SHARE_IMAGE },
    {
      "@context": "https://schema.org",
      "@type": "EducationEvent",
      name: title,
      description,
      url,
      image: SHARE_IMAGE,
      startDate: NEXT_EVENT.startDate,
      endDate: NEXT_EVENT.endDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: "Zürich",
        address: { "@type": "PostalAddress", addressLocality: "Zürich", addressCountry: "CH" },
      },
      organizer: ORGANIZER,
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "CHF",
        lowPrice: NEXT_EVENT.lowPrice,
        highPrice: NEXT_EVENT.highPrice,
        url,
      },
    },
  ];
}

/** Pages meant for one person or for staff (surveys, admin, receipts): own title, kept out of search. */
export function privatePageHead(title: string) {
  const full = `${title} — Vibe Code Workshop`;
  return {
    meta: [
      { title: full },
      { property: "og:title", content: full },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}

export const IDEAS_META = {
  en: {
    title: "App Idea Generator — Vibe Code Workshop",
    description: "Describe your interest area and get AI-generated app ideas you can build in the Vibe Code Workshop.",
  },
  de: {
    title: "App-Ideen-Generator — Vibe Code Workshop",
    description: "Beschreibe dein Interessensgebiet und erhalte KI-generierte App-Ideen, die du im Vibe Code Workshop bauen kannst.",
  },
} as const;
