import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Database,
  Layers3,
  Monitor,
  Network,
  Smartphone,
  Terminal,
  Workflow,
} from "lucide-react";

import { SiGithub as Github } from "react-icons/si";

import { getPublicProjectRepositories, isPublicProject } from "@/lib/projects/project-utils";

import type { ProfessionalProject, ProjectCategoryId, ProjectStatus } from "@/types/project";

import styles from "./ProjectCard.module.css";

const CATEGORY_ICONS = {
  "full-stack": Layers3,
  backend: Database,
  frontend: Monitor,
  "artificial-intelligence": BrainCircuit,
  "enterprise-saas": Network,
  automation: Workflow,
  mobile: Smartphone,
  desktop: Monitor,
  "developer-tooling": Terminal,
  "research-development": Code2,
} satisfies Record<ProjectCategoryId, typeof Code2>;

const CATEGORY_LABELS: Record<ProjectCategoryId, string> = {
  "full-stack": "Full-Stack Development",
  backend: "Backend Engineering",
  frontend: "Frontend Development",
  "artificial-intelligence": "Artificial Intelligence",
  "enterprise-saas": "Enterprise SaaS",
  automation: "Business Automation",
  mobile: "Mobile Development",
  desktop: "Desktop Applications",
  "developer-tooling": "Developer Tooling",
  "research-development": "Research and Development",
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  completed: "Completed",
  "in-development": "In development",
  prototype: "Prototype",
  "academic-project": "Academic project",
  "conceptual-design": "Conceptual design",
  archived: "Archived",
};

interface ProjectCardProps {
  readonly project: ProfessionalProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  if (!isPublicProject(project)) {
    return null;
  }

  const Icon = CATEGORY_ICONS[project.category];

  const technologies = project.technologies
    .filter(
      (technology) =>
        technology.featured &&
        technology.verification !== "pending-review" &&
        (technology.status === "implemented" || technology.status === "in-progress"),
    )
    .slice(0, 6);

  const repositories = getPublicProjectRepositories(project);

  return (
    <article
      className={styles.card}
      data-project-reveal="1"
      data-project-card={project.id}
      data-project-category={project.category}
      data-project-status={project.status}
      data-project-featured={project.featured}
      aria-label={project.title}
    >
      <div className={styles.cover} data-project-cover data-category={project.category}>
        {project.coverImage ? (
          <Image
            src={project.coverImage.src}
            alt={project.coverImage.alt}
            width={project.coverImage.width}
            height={project.coverImage.height}
            sizes="(max-width: 700px) 100vw, 50vw"
            className={styles.coverImage}
            data-project-cover-image
          />
        ) : (
          <div className={styles.coverGraphic} aria-hidden="true">
            <div className={styles.coverGrid} />

            <div className={styles.outerRing} />

            <div className={styles.innerRing} />

            <div className={styles.iconContainer}>
              <Icon size={42} strokeWidth={1.5} />
            </div>

            <span className={styles.coverCode}>{project.id.toUpperCase()}</span>
          </div>
        )}

        {project.featured && <span className={styles.featuredLabel}>Featured project</span>}
      </div>

      <div className={styles.content}>
        <div className={styles.metadata}>
          <span className={styles.category}>{CATEGORY_LABELS[project.category]}</span>

          <span className={styles.status} data-status={project.status}>
            <span className={styles.statusDot} aria-hidden="true" />

            {STATUS_LABELS[project.status]}
          </span>
        </div>

        <h3 className={styles.title}>{project.title}</h3>

        {project.subtitle && <p className={styles.subtitle}>{project.subtitle}</p>}

        <p className={styles.summary}>{project.summary}</p>

        {technologies.length > 0 && (
          <ul className={styles.technologies} aria-label="Featured technologies">
            {technologies.map((technology) => (
              <li key={technology.id} className={styles.technology}>
                {technology.name}
              </li>
            ))}
          </ul>
        )}

        <div className={styles.verification}>
          {project.verification === "verified"
            ? "Verified project evidence"
            : "Self-reported project information"}
        </div>

        <div className={styles.footer}>
          <span className={styles.repositoryCount}>
            <Github size={16} aria-hidden="true" />
            {repositories.length} {repositories.length === 1 ? "repository" : "repositories"}
          </span>

          {repositories[0] && (
            <a
              className={styles.repositoryLink}
              href={repositories[0].href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.title} repository on GitHub (opens in a new tab)`}
            >
              GitHub
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>

        <Link
          href={`/projects/${project.slug}`}
          className={styles.caseStudyLink}
          aria-label={`View case study: ${project.title}`}
          data-project-case-study-link={project.id}
        >
          <span>View case study</span>

          <ArrowRight size={18} aria-hidden="true" />
        </Link>

        <details className={styles.details}>
          <summary className={styles.detailsSummary}>Project overview</summary>

          <div className={styles.detailsContent}>
            <p>{project.description}</p>

            <div>
              <h4>Personal role</h4>

              <p>{project.personalRole}</p>
            </div>

            {project.problemStatement && (
              <div>
                <h4>Problem</h4>

                <p>{project.problemStatement}</p>
              </div>
            )}

            {project.solution && (
              <div>
                <h4>Solution</h4>

                <p>{project.solution}</p>
              </div>
            )}

            {repositories.length > 0 && (
              <div>
                <h4>Source repositories</h4>

                <ul className={styles.repositoryList}>
                  {repositories.map((repository) => (
                    <li key={repository.id}>
                      <a
                        href={repository.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${repository.name} (opens in a new tab)`}
                      >
                        {repository.name}

                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.limitations.length > 0 && (
              <div>
                <h4>Current limitations</h4>

                <ul className={styles.limitations}>
                  {project.limitations.map((limitation) => (
                    <li key={limitation}>{limitation}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      </div>
    </article>
  );
}
