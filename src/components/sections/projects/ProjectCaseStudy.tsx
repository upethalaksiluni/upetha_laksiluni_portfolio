import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Code2,
  FolderKanban,
  Layers3,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  getProjectCategory,
  getProjectStatus,
  getProjectType,
  getPublicProjectGallery,
  getPublicProjectRepositories,
  getPublicProjectResources,
} from "@/lib/projects/project-utils";

import type { ProfessionalProject, ProjectTechnicalSection } from "@/types/project";

import { ProjectGallery } from "./ProjectGallery";
import { ProjectEngineeringDetails } from "./ProjectEngineeringDetails";
import { ProjectCaseStudyNavigation } from "./ProjectCaseStudyNavigation";

import styles from "./ProjectCaseStudy.module.css";

interface ProjectCaseStudyProps {
  readonly project: ProfessionalProject;
}

interface TechnicalSectionProps {
  readonly id: string;
  readonly title: string;
  readonly items: readonly ProjectTechnicalSection[];
}

interface TextSectionProps {
  readonly id: string;
  readonly title: string;
  readonly items: readonly string[];
}

const implementationLabels = {
  implemented: "Implemented",
  "in-progress": "In progress",
  planned: "Planned",
  proposed: "Proposed",
} as const;

const verificationLabels = {
  verified: "Verified evidence",
  "self-reported": "Self-reported",
  "pending-review": "Pending review",
} as const;

function TechnicalSection({ id, title, items }: TechnicalSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>

      <div className={styles.detailGrid}>
        {items.map((item) => (
          <article key={item.id} className={styles.detailCard}>
            <div className={styles.badges}>
              <span className={styles.badge}>{implementationLabels[item.status]}</span>

              <span className={styles.verification}>{verificationLabels[item.verification]}</span>
            </div>

            <h3>{item.title}</h3>

            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function TextSection({ id, title, items }: TextSectionProps) {
  const visibleItems = [
    ...new Set(items.map((item) => item.trim()).filter((item) => item.length > 0)),
  ];

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>

      <ul className={styles.textList}>
        {visibleItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectCaseStudy({ project }: ProjectCaseStudyProps) {
  const category = getProjectCategory(project.category);

  const status = getProjectStatus(project.status);

  const type = getProjectType(project.type);

  const repositories = getPublicProjectRepositories(project);

  const resources = getPublicProjectResources(project);

  const gallery = getPublicProjectGallery(project);

  const technicalSections: readonly TechnicalSectionProps[] = [
    {
      id: "personal-contributions",
      title: "Personal contributions",
      items: project.personalContributions,
    },
    {
      id: "implementation-details",
      title: "Technical implementation",
      items: project.implementationDetails,
    },
    {
      id: "technical-challenges",
      title: "Technical challenges",
      items: project.technicalChallenges,
    },
    {
      id: "security-considerations",
      title: "Security considerations",
      items: project.securityConsiderations,
    },
    {
      id: "testing",
      title: "Testing and quality assurance",
      items: project.testing,
    },
  ];

  const textSections: readonly TextSectionProps[] = [
    {
      id: "limitations",
      title: "Current limitations",
      items: project.limitations,
    },
    {
      id: "future-improvements",
      title: "Future improvements",
      items: project.futureImprovements,
    },
    {
      id: "learning-outcomes",
      title: "Learning outcomes",
      items: project.learningOutcomes,
    },
  ];

  return (
    <div className={styles.caseStudy} data-project-case-study={project.id}>
      {/* Breadcrumb navigation */}

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link>

        <span aria-hidden="true">/</span>

        <Link href="/projects">Projects</Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">{project.title}</span>
      </nav>

      {/* Return to catalogue */}

      <Link href="/projects" className={styles.backLink}>
        <ArrowLeft size={18} aria-hidden="true" />
        Back to projects
      </Link>

      {/* Case study hero */}

      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Engineering case study</p>

          <div className={styles.badges}>
            {category && <span className={styles.badge}>{category.name}</span>}

            {status && <span className={styles.badge}>{status.label}</span>}
          </div>

          <h1>{project.title}</h1>

          {project.subtitle && <p className={styles.subtitle}>{project.subtitle}</p>}

          <p className={styles.summary}>{project.summary}</p>

          <div className={styles.actions}>
            <a href="#project-overview" className={styles.primaryLink}>
              <BookOpen size={18} aria-hidden="true" />
              Explore case study
            </a>

            {repositories.length > 0 && (
              <a href="#project-repositories" className={styles.secondaryLink}>
                <Code2 size={18} aria-hidden="true" />
                Source repositories
              </a>
            )}
          </div>
        </div>

        {/* Project cover */}

        <figure className={styles.cover}>
          {project.coverImage ? (
            <>
              <Image
                src={project.coverImage.src}
                loading="eager"
                alt={project.coverImage.alt}
                width={project.coverImage.width}
                height={project.coverImage.height}
                sizes="(max-width: 1100px) 100vw, 50vw"
                className={styles.coverImage}
              />

              {project.coverImage.caption && <figcaption>{project.coverImage.caption}</figcaption>}
            </>
          ) : (
            <div className={styles.coverFallback}>
              <FolderKanban size={72} aria-hidden="true" />

              <span>{project.title}</span>
            </div>
          )}
        </figure>
      </header>

      {/* Core project information */}

      <dl className={styles.facts}>
        <div className={styles.fact}>
          <UserRound size={22} aria-hidden="true" />

          <dt>Personal role</dt>

          <dd>{project.personalRole}</dd>
        </div>

        <div className={styles.fact}>
          <Layers3 size={22} aria-hidden="true" />

          <dt>Project type</dt>

          <dd>{type?.label || project.type}</dd>
        </div>

        <div className={styles.fact}>
          <FolderKanban size={22} aria-hidden="true" />

          <dt>Development status</dt>

          <dd>{status?.label || project.status}</dd>
        </div>

        <div className={styles.fact}>
          <ShieldCheck size={22} aria-hidden="true" />

          <dt>Evidence classification</dt>

          <dd>{verificationLabels[project.verification]}</dd>
        </div>
      </dl>

      {/* Case study section navigation */}

      <nav className={styles.sectionNavigation} aria-label="Case study sections">
        <a href="#project-overview">Overview</a>

        {project.technologies.length > 0 && <a href="#project-technologies">Technologies</a>}

        {project.features.length > 0 && <a href="#project-features">Features</a>}

        {technicalSections
          .filter((section) => section.items.length > 0)
          .map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}

        {textSections
          .filter((section) => section.items.some((item) => item.trim().length > 0))
          .map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}

        {repositories.length > 0 && <a href="#project-repositories">Repositories</a>}

        {resources.length > 0 && <a href="#project-resources">Resources</a>}

        <a href="#project-gallery">Project gallery</a>
      </nav>

      {/* Project overview */}

      <section
        id="project-overview"
        className={styles.section}
        aria-labelledby="project-overview-title"
      >
        <h2 id="project-overview-title">Project overview</h2>

        <p>{project.description}</p>

        {(project.problemStatement || project.solution) && (
          <div className={styles.detailGrid}>
            {project.problemStatement && (
              <article className={styles.detailCard}>
                <h3>Problem statement</h3>

                <p>{project.problemStatement}</p>
              </article>
            )}

            {project.solution && (
              <article className={styles.detailCard}>
                <h3>Proposed or implemented solution</h3>

                <p>{project.solution}</p>
              </article>
            )}
          </div>
        )}
      </section>

      {/* Technology stack */}

      {project.technologies.length > 0 && (
        <section
          id="project-technologies"
          className={styles.section}
          aria-labelledby="project-technologies-title"
        >
          <h2 id="project-technologies-title">Technology stack</h2>

          <p>Technologies are classified according to their recorded implementation status.</p>

          <div className={styles.technologyGrid}>
            {project.technologies.map((technology) => (
              <article key={technology.id} className={styles.technologyCard}>
                <Code2 size={20} aria-hidden="true" />

                <h3>{technology.name}</h3>

                <span className={styles.badge}>{implementationLabels[technology.status]}</span>

                {technology.version && <p>Version: {technology.version}</p>}

                {technology.description && <p>{technology.description}</p>}

                <span className={styles.verification}>
                  {verificationLabels[technology.verification]}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Project features */}

      <TechnicalSection id="project-features" title="Project features" items={project.features} />

      {/* Technical case study sections */}

      {technicalSections.map((section) => (
        <TechnicalSection
          key={section.id}
          id={section.id}
          title={section.title}
          items={section.items}
        />
      ))}

      {/* Limitations, improvements and learning */}

      {textSections.map((section) => (
        <TextSection key={section.id} id={section.id} title={section.title} items={section.items} />
      ))}

      {/* Source repositories */}

      {repositories.length > 0 && (
        <section
          id="project-repositories"
          className={styles.section}
          aria-labelledby="project-repositories-title"
        >
          <h2 id="project-repositories-title">Source repositories</h2>

          <div className={styles.detailGrid}>
            {repositories.map((repository) => (
              <article key={repository.id} className={styles.detailCard}>
                <Code2 size={24} aria-hidden="true" />

                <h3>{repository.name}</h3>

                <p>{repository.role}</p>

                {repository.description && <p>{repository.description}</p>}

                <p className={styles.verification}>{verificationLabels[repository.verification]}</p>

                <a
                  href={repository.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.externalLink}
                >
                  Open repository
                  <span className={styles.visuallyHidden}>
                    {" "}
                    {repository.name} (opens in a new tab)
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Project resources */}

      {resources.length > 0 && (
        <section
          id="project-resources"
          className={styles.section}
          aria-labelledby="project-resources-title"
        >
          <h2 id="project-resources-title">Project resources</h2>

          <div className={styles.detailGrid}>
            {resources.map((resource) => (
              <article key={resource.id} className={styles.detailCard}>
                <h3>{resource.label}</h3>

                {resource.description && <p>{resource.description}</p>}

                <p className={styles.verification}>{verificationLabels[resource.verification]}</p>

                <a
                  href={resource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.externalLink}
                >
                  Open resource
                  <span className={styles.visuallyHidden}>
                    {" "}
                    {resource.label} (opens in a new tab)
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Public project screenshot gallery */}

      <ProjectGallery key={project.id} images={gallery} />

      {/* Engineering architecture and evidence */}

      <ProjectEngineeringDetails project={project} />

      {/* Evidence transparency notice */}

      <aside className={styles.evidenceNotice}>
        <ShieldCheck size={28} aria-hidden="true" />

        <div>
          <h2>Engineering evidence and transparency</h2>

          <p>
            This case study distinguishes reported implementations, verified evidence and planned
            development. Project descriptions do not imply independent performance certification or
            production readiness.
          </p>
        </div>
      </aside>

      {/* Related projects and navigation */}

      <ProjectCaseStudyNavigation project={project} />

      {/* Case study footer */}

      <footer className={styles.footer}>
        <Link href="/projects" className={styles.secondaryLink}>
          <ArrowLeft size={18} aria-hidden="true" />
          Explore all projects
        </Link>
      </footer>
    </div>
  );
}
