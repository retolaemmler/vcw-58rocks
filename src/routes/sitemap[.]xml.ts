import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";

import {
  isSitemapRouteIncluded,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";

const BASE_URL = "https://vibecodeworkshop.ch";
const LANGS = ["en", "de"] as const;
// Public pages that exist once per language.
const LANG_ROUTES = [
  { id: "/$lang/", to: "/$lang" },
  { id: "/$lang/team", to: "/$lang/team" },
  { id: "/$lang/contact", to: "/$lang/contact" },
] as const;

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        for (const { id: routeId, to } of LANG_ROUTES) {
          if (!isSitemapRouteIncluded(router.routesById[routeId])) continue;
          for (const lang of LANGS) {
            const location = router.buildLocation({
              to,
              params: { lang },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, routeId);
            if (path) entries.push({ path });
          }
        }
        if (entries.length === 0) {
          return new Response("No pages are included in this sitemap.", {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
