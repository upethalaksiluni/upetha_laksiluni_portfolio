import { staticPageMetadata } from "@/lib/seo/static-pages";

import { ProjectsDashboard } from "@/components/sections/projects/ProjectsDashboard";

import { PROJECTS } from "@/content/projects";

import { getPublicProjects, getProjectCatalogueStatistics } from "@/lib/projects/project-utils";

export const metadata = staticPageMetadata("/projects");

export default function ProjectsPage() {
  const projects = getPublicProjects(PROJECTS);

  const statistics = getProjectCatalogueStatistics(projects);

  return <ProjectsDashboard projects={projects} statistics={statistics} />;
}
