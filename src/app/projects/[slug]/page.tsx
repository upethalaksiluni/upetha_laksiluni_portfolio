import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { ProjectCaseStudy } from "@/components/sections/projects/ProjectCaseStudy";

import { PROJECTS } from "@/content/projects";

import { findPublicProjectBySlug, getPublicProjects } from "@/lib/projects/project-utils";

interface ProjectPageProps {
  readonly params: Promise<{
    readonly slug: string;
  }>;
}

export const dynamicParams = true;

const unavailableProjectMetadata: Metadata = {
  title: "Project not found",

  description: "The requested project is unavailable or has not been published.",

  robots: {
    index: false,
    follow: false,
  },
};

function resolvePublicProject(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug)) {
    return undefined;
  }

  const project = findPublicProjectBySlug(PROJECTS, slug);

  if (!project || project.slug !== slug) {
    return undefined;
  }

  return project;
}

export function generateStaticParams() {
  return getPublicProjects(PROJECTS).map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;

  const project = resolvePublicProject(slug);

  if (!project) {
    return unavailableProjectMetadata;
  }

  return {
    title: project.seo.title || project.title,

    description: project.seo.description || project.summary,

    keywords: [...project.seo.keywords],

    robots: {
      index: false,
      follow: false,
    },

    openGraph: {
      title: project.title,

      description: project.summary,

      type: "website",
    },

    twitter: {
      card: "summary",

      title: project.title,

      description: project.summary,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;

  const project = resolvePublicProject(slug);

  if (!project) {
    notFound();
  }

  return <ProjectCaseStudy project={project} />;
}
