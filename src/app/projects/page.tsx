import type { Metadata } from "next";

import { ProjectsDashboard } from "@/components/sections/projects/ProjectsDashboard";

import { PROJECTS } from "@/content/projects";

import { getPublicProjects, getProjectCatalogueStatistics } from "@/lib/projects/project-utils";

export const metadata: Metadata = {
  title: "Projects",

  description:
    "Explore Upetha Laksiluni's software engineering projects, full-stack applications, intelligent systems and technical development work.",

  robots: {
    index: false,
    follow: false,
  },
};

export default function ProjectsPage() {
  const projects = getPublicProjects(PROJECTS);

  const statistics = getProjectCatalogueStatistics(projects);

  return <ProjectsDashboard projects={projects} statistics={statistics} />;
}
