import "server-only";

import { PROJECTS } from "@/content/projects";
import { getPublicResearchCatalogue } from "@/content/research/public.server";
import { getResearchPaperAccess } from "@/content/research/paper-access.server";
import { SERVICES } from "@/content/services/catalogue";
import { getPublicProjects } from "@/lib/projects/project-utils";
import { getStaticSeoRoutes } from "./static-pages";

export function getCanonicalSeoRoutes() {
  const research = getPublicResearchCatalogue();
  return [
    ...getStaticSeoRoutes(),
    ...getPublicProjects(PROJECTS).map(({ slug, seo }) => ({
      path: "/projects/" + slug,
      eligible: seo.indexable,
    })),
    ...research.map(({ slug, seo }) => ({
      path: "/research/" + slug,
      eligible: seo.indexable,
    })),
    ...research
      .filter(({ slug }) => getResearchPaperAccess(slug))
      .map(({ slug }) => ({
        path: "/research/" + slug + "/paper",
        eligible: false,
      })),
    ...SERVICES.map(({ slug }) => ({ path: "/services/" + slug, eligible: true })),
  ];
}
