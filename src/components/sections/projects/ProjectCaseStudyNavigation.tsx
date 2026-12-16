import Image from "next/image";
import Link from "next/link";

import { ArrowLeft, ArrowRight, ArrowUpRight, FolderKanban, Layers3 } from "lucide-react";

import { PROJECTS } from "@/content/projects";

import {
  getProjectCategory,
  getProjectNavigation,
  getProjectStatus,
  getRelatedProjects,
  isPublicProject,
} from "@/lib/projects/project-utils";

import type { ProfessionalProject } from "@/types/project";

import styles from "./ProjectCaseStudyNavigation.module.css";

interface ProjectCaseStudyNavigationProps {
  readonly project: ProfessionalProject;
}

interface RelatedProjectCardProps {
  readonly project: ProfessionalProject;
}

interface AdjacentProjectLinkProps {
  readonly project: ProfessionalProject;
  readonly direction: "previous" | "next";
}

function RelatedProjectCard({ project }: RelatedProjectCardProps) {
  const category = getProjectCategory(project.category);
  const status = getProjectStatus(project.status);

  return (
    <article className={styles.relatedCard} data-related-project={project.id}>
      <div className={styles.cover}>
        {project.coverImage ? (
          <Image
            src={project.coverImage.src}
            alt={project.coverImage.alt}
            width={project.coverImage.width}
            height={project.coverImage.height}
            sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={styles.coverImage}
          />
        ) : (
          <div className={styles.coverFallback} aria-hidden="true">
            <FolderKanban size={42} strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className={styles.cardContent}>
        <div className={styles.metadata}>
          {category && <span className={styles.category}>{category.name}</span>}

          {status && <span className={styles.status}>{status.label}</span>}
        </div>

        <h3>{project.title}</h3>

        <p>{project.summary}</p>

        <Link
          href={`/projects/${project.slug}`}
          className={styles.caseStudyLink}
          aria-label={`View case study: ${project.title}`}
          data-related-project-link
        >
          View case study
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function AdjacentProjectLink({ project, direction }: AdjacentProjectLinkProps) {
  const isPrevious = direction === "previous";

  const Icon = isPrevious ? ArrowLeft : ArrowRight;

  const label = isPrevious ? "Previous project" : "Next project";

  const category = getProjectCategory(project.category);

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={styles.adjacentLink}
      data-direction={direction}
      data-project-navigation-link={direction}
      aria-label={`${label}: ${project.title}`}
    >
      <span className={styles.directionIcon}>
        <Icon size={22} aria-hidden="true" />
      </span>

      <span className={styles.adjacentContent}>
        <span className={styles.directionLabel}>{label}</span>

        <span className={styles.adjacentTitle}>{project.title}</span>

        {category && <span className={styles.adjacentCategory}>{category.name}</span>}
      </span>
    </Link>
  );
}

export function ProjectCaseStudyNavigation({ project }: ProjectCaseStudyNavigationProps) {
  if (!isPublicProject(project)) {
    return null;
  }

  const relatedProjects = getRelatedProjects(PROJECTS, project.id);

  const navigation = getProjectNavigation(PROJECTS, project.id);

  return (
    <div className={styles.navigation} data-project-case-study-navigation>
      {relatedProjects.length > 0 && (
        <section
          id="related-projects"
          className={styles.relatedSection}
          aria-labelledby="related-projects-title"
          data-related-projects
        >
          <header className={styles.sectionHeader}>
            <div className={styles.headingIcon} aria-hidden="true">
              <Layers3 size={24} />
            </div>

            <div className={styles.headingContent}>
              <p className={styles.eyebrow}>Continue exploring</p>

              <h2 id="related-projects-title">Related engineering projects</h2>

              <p className={styles.description}>
                Explore other projects connected through technologies, engineering disciplines and
                recorded project relationships.
              </p>
            </div>
          </header>

          <div className={styles.relatedGrid}>
            {relatedProjects.map((relatedProject) => (
              <RelatedProjectCard key={relatedProject.id} project={relatedProject} />
            ))}
          </div>
        </section>
      )}

      {(navigation.previous || navigation.next) && (
        <nav
          className={styles.adjacentNavigation}
          aria-label="Project case study navigation"
          data-project-adjacent-navigation
        >
          {navigation.previous && (
            <AdjacentProjectLink project={navigation.previous} direction="previous" />
          )}

          {navigation.next && <AdjacentProjectLink project={navigation.next} direction="next" />}
        </nav>
      )}
    </div>
  );
}
