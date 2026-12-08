import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site-config";
import { cityPath, getAllCityPages, getAllStates, statePath } from "@/lib/clinic-directory";
import { drugPanels } from "@/content/drug-catalog";
import { features } from "@/lib/features";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/occupational-health",
    "/employer-account",
    "/dot-testing",
    "/services/drug-and-alcohol-testing",
    "/services/rapid-drug-testing",
    "/services/oral-fluid-testing",
    "/services/hair-drug-testing",
    "/services/mobile-drug-testing",
    "/blood-profiles",
    "/blood-profiles/immunity-panels",
    "/blood-profiles/specialty-panels",
    "/employer-solutions",
    "/physicals",
    "/testology-labs",
    "/vaccines",
    "/respiratory-fit-testing",
    "/vision-testing",
    "/paramedical-services",
    "/genetic-testing",
    "/mobile-phlebotomy",
    "/event-drug-testing",
    "/partnered-labs",
    "/lab-partnerships",
    ...(features.clinicLocator ? ["/clinic-locator", "/nationwide-services"] : []),
    "/catalog/drugs",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/hipaa-notice",
  ];

  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  // Drug catalog panel pages, plus the clinic directory: one page per state and cities with enough clinics.
  const directory: MetadataRoute.Sitemap = [
    ...drugPanels.map((panel) => ({ path: `/catalog/drugs/${panel.id}`, priority: 0.6 })),
    ...(features.clinicLocator
      ? [
          ...getAllStates().map((state) => ({ path: statePath(state), priority: 0.6 })),
          ...getAllCityPages().map((city) => ({ path: cityPath(city), priority: 0.5 })),
        ]
      : []),
  ].map(({ path, priority }) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority,
  }));

  return [...pages, ...directory];
}