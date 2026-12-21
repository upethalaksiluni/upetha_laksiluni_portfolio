import { ArrowDown, Code2, FolderKanban, Layers3, Network, ShieldCheck, Star } from "lucide-react";

import { SiGithub as Github } from "react-icons/si";

import type { ProfessionalProject, ProjectCatalogueStatistics } from "@/types/project";

import { getFeaturedProjects } from "@/lib/projects/project-utils";

import { ProjectCard } from "./ProjectCard";
import { ProjectsAnimation } from "./ProjectsAnimation";
import { ProjectsExplorer } from "./ProjectsExplorer";

import styles from "./ProjectsDashboard.module.css";

interface ProjectsDashboardProps {
  readonly projects: readonly ProfessionalProject[];
  readonly statistics: ProjectCatalogueStatistics;
}

export function ProjectsDashboard({ projects, statistics }: ProjectsDashboardProps) {
  const featuredProjects = getFeaturedProjects(projects);

  const metrics = [
    {
      id: "projects",
      label: "Projects",
      value: statistics.totalProjects,
      icon: FolderKanban,
    },
    {
      id: "featured",
      label: "Featured projects",
      value: statistics.featuredProjects,
      icon: Star,
    },
    {
      id: "technologies",
      label: "Technologies",
      value: statistics.totalTechnologies,
      icon: Code2,
    },
    {
      id: "repositories",
      label: "Repository references",
      value: statistics.totalRepositories,
      icon: Github,
    },
  ];

  return (
    <ProjectsAnimation>
      <div className={styles.dashboard} data-portfolio-section="projects">
        <section className={styles.hero} aria-labelledby="projects-page-title">
          <div className={styles.heroContent}>
            <p className={styles.eyebrow} data-project-reveal="0">
              Software engineering portfolio
            </p>

            <h1 id="projects-page-title" data-project-reveal="1">
              Projects &amp; Engineering
            </h1>

            <p className={styles.heroSubtitle} data-project-reveal="2">
              Ideas into systems.
              <br />
              Engineering into solutions.
            </p>

            <p className={styles.heroDescription} data-project-reveal="3">
              Explore software projects, distributed applications, intelligent systems and practical
              engineering implementations developed across different technologies and problem
              domains.
            </p>

            <a href="#project-catalogue" className="button-primary" data-project-reveal="4">
              Explore projects
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>

          <div
            className={styles.engineeringVisual}
            aria-hidden="true"
            data-project-engineering-visual
          >
            <div className={styles.visualGrid} data-project-visual-grid />

            <div className={styles.visualHeading} data-project-reveal="0">
              <Network size={18} />
              Engineering ecosystem
            </div>

            <div className={styles.visualNodes}>
              <div
                className={styles.visualNode}
                data-project-visual-node="development"
                data-project-reveal="1"
              >
                <Code2 size={26} />

                <span>Development</span>
              </div>

              <div
                className={styles.visualNode}
                data-project-visual-node="architecture"
                data-project-reveal="2"
              >
                <Layers3 size={26} />

                <span>Architecture</span>
              </div>

              <div className={styles.visualCore} data-project-visual-core data-project-reveal="3">
                <Network size={42} strokeWidth={1.5} />

                <strong>Engineering</strong>

                <span>Design &middot; Build &middot; Validate</span>
              </div>

              <div
                className={styles.visualNode}
                data-project-visual-node="quality"
                data-project-reveal="4"
              >
                <ShieldCheck size={26} />

                <span>Quality</span>
              </div>

              <div
                className={styles.visualNode}
                data-project-visual-node="source"
                data-project-reveal="5"
              >
                <Github size={26} />

                <span>Source code</span>
              </div>
            </div>

            <p className={styles.visualCaption} data-project-reveal="6">
              From technical concepts to practical software systems
            </p>
          </div>
        </section>

        <section className={styles.metricsSection} aria-label="Project catalogue statistics">
          <dl className={styles.metrics} data-project-metrics>
            {metrics.map((metric, index) => {
              const Icon = metric.icon;

              return (
                <div
                  key={metric.id}
                  className={styles.metric}
                  data-project-metric={metric.id}
                  data-metric-value={metric.value}
                  data-project-metric-card
                  data-project-reveal={index}
                >
                  <span className={styles.metricIcon} aria-hidden="true">
                    <Icon size={22} />
                  </span>

                  <dt>{metric.label}</dt>

                  <dd>
                    <span aria-hidden="true" data-project-metric-value>
                      {metric.value}
                    </span>

                    <span
                      style={{
                        position: "absolute",
                        width: "1px",
                        height: "1px",
                        padding: 0,
                        margin: "-1px",
                        overflow: "hidden",
                        clipPath: "inset(50%)",
                        whiteSpace: "nowrap",
                        border: 0,
                      }}
                    >
                      {metric.value}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>

          <p className={styles.metricNote} data-project-reveal="0">
            Statistics represent available catalogue records and reported technology and repository
            references, not independently verified production deployments.
          </p>
        </section>

        {featuredProjects.length > 0 && (
          <section
            id="featured-projects"
            className={styles.section}
            aria-labelledby="featured-projects-title"
          >
            <div className={styles.sectionHeading} data-project-reveal="0">
              <p className={styles.eyebrow}>Selected work</p>

              <h2 id="featured-projects-title">Featured engineering projects</h2>

              <p>
                Selected projects demonstrating different software engineering approaches and
                technical capabilities.
              </p>
            </div>

            <div className={styles.projectGrid} data-featured-projects data-balanced-grid="project">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>
        )}

        <ProjectsExplorer projects={projects} />

        <aside className={styles.evidenceNote} data-project-reveal="0">
          <div className={styles.evidenceIcon} aria-hidden="true">
            <ShieldCheck size={26} />
          </div>

          <div>
            <h2>Engineering evidence and transparency</h2>

            <p>
              Project descriptions distinguish reported implementations from planned functionality.
              Repository references, development status and current limitations are presented
              without implying independently verified performance or production readiness.
            </p>
          </div>
        </aside>
      </div>
    </ProjectsAnimation>
  );
}
