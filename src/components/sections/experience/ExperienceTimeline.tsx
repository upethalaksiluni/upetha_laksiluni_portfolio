import { PageIllustration } from "@/components/ui/PageIllustration";

import {
  ArrowDown,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Cloud,
  Code2,
  Database,
  GitBranch,
  Layers3,
  Network,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { getPublishedExperience } from "@/content/experience";

import ExperienceCard from "./ExperienceCard";

import styles from "./ExperienceTimeline.module.css";

const DEVELOPMENT_PATHWAY = [
  {
    id: "learn",
    title: "Learn",
    description:
      "Developing strong foundations through education, technical learning and practical exploration.",
    icon: BookOpen,
  },
  {
    id: "develop",
    title: "Develop",
    description:
      "Applying programming knowledge to frontend, backend and full-stack application development.",
    icon: Code2,
  },
  {
    id: "integrate",
    title: "Integrate",
    description:
      "Connecting applications, databases, services and infrastructure into functional systems.",
    icon: Network,
  },
  {
    id: "engineer",
    title: "Engineer",
    description:
      "Building maintainable software through architecture, testing and professional engineering practices.",
    icon: Layers3,
  },
] as const;

const ENGINEERING_AREAS = [
  {
    id: "application-development",
    title: "Application Development",
    description:
      "Frontend and backend development, responsive interfaces and full-stack application functionality.",
    icon: Code2,
  },
  {
    id: "backend-systems",
    title: "Backend Systems",
    description: "Application services, REST APIs, integration and structured backend development.",
    icon: Network,
  },
  {
    id: "data-engineering",
    title: "Database Engineering",
    description:
      "Database design, data management, application integration and query optimisation.",
    icon: Database,
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    description:
      "Application deployment, infrastructure awareness and collaborative delivery workflows.",
    icon: Cloud,
  },
  {
    id: "quality-security",
    title: "Quality & Security",
    description:
      "Software testing, debugging, application reliability and security-aware development.",
    icon: ShieldCheck,
  },
  {
    id: "collaboration",
    title: "Engineering Collaboration",
    description:
      "Version control, collaborative development, technical communication and team-based delivery.",
    icon: GitBranch,
  },
] as const;

function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}

export default function ExperienceTimeline() {
  const experiences = getPublishedExperience();

  const organisationCount = new Set(experiences.map((experience) => experience.organisation)).size;

  const capabilityCount = new Set(experiences.flatMap((experience) => experience.capabilities))
    .size;

  const metrics = [
    {
      id: "roles",
      label: "Professional roles",
      value: experiences.length,
      icon: BriefcaseBusiness,
    },
    {
      id: "organisations",
      label: "Organisations",
      value: organisationCount,
      icon: Building2,
    },
    {
      id: "capabilities",
      label: "Capability areas",
      value: capabilityCount,
      icon: TrendingUp,
    },
  ];

  return (
    <div className={styles.page} data-portfolio-section="experience">
      <section className={styles.hero} aria-labelledby="experience-page-title">
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>02 / PROFESSIONAL JOURNEY</p>

          <h1 id="experience-page-title">
            Building experience.
            <span> Engineering progress.</span>
          </h1>

          <p className={styles.heroDescription}>
            A professional journey shaped by practical engineering, software development and
            continuous learning.
          </p>

          <PageIllustration kind="experience" />

          <a href="#career-timeline" className="button-secondary">
            Explore my journey
            <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.visualHeader}>
            <span className={styles.visualIndicator} />

            <span>CAREER DEVELOPMENT</span>
          </div>

          <div className={styles.progression}>
            <div className={styles.progressionNode}>
              <span className={styles.progressionNumber}>01</span>

              <BookOpen size={25} aria-hidden="true" />

              <strong>Technical Foundation</strong>

              <span>Education & practical learning</span>
            </div>

            <div className={styles.progressionConnector} aria-hidden="true">
              <ArrowDown size={18} />
            </div>

            <div className={styles.progressionNode}>
              <span className={styles.progressionNumber}>02</span>

              <Code2 size={25} aria-hidden="true" />

              <strong>DevOps Internship</strong>

              <span>Full-stack development</span>
            </div>

            <div className={styles.progressionConnector} aria-hidden="true">
              <ArrowDown size={18} />
            </div>

            <div className={styles.progressionNode}>
              <span className={styles.progressionNumber}>03</span>

              <BriefcaseBusiness size={25} aria-hidden="true" />

              <strong>Software Engineering</strong>

              <span>Professional engineering practice</span>
            </div>
          </div>

          <p className={styles.visualCaption}>
            From technical foundations to professional software engineering.
          </p>
        </div>
      </section>

      <section
        className={styles.metrics}
        data-balanced-grid="three-compact"
        aria-label="Professional experience overview"
      >
        {metrics.map((metric) => {
          const MetricIcon = metric.icon;

          return (
            <article key={metric.id} className={styles.metricCard}>
              <div className={styles.metricIcon}>
                <MetricIcon size={23} aria-hidden="true" />
              </div>

              <div className={styles.metricContent}>
                <strong className={styles.metricValue}>{formatCount(metric.value)}</strong>

                <span className={styles.metricLabel}>{metric.label}</span>
              </div>
            </article>
          );
        })}
      </section>

      <section
        id="career-timeline"
        className={styles.section}
        aria-labelledby="career-timeline-title"
      >
        <header className={styles.sectionHeading}>
          <p className={styles.eyebrow}>01 / CAREER TIMELINE</p>

          <h2 id="career-timeline-title">Professional employment</h2>

          <p>
            Explore my professional roles, responsibilities and the technical capabilities developed
            through practical engineering experience.
          </p>
        </header>

        {experiences.length > 0 ? (
          <ol className={styles.timeline}>
            {experiences.map((experience, index) => (
              <li key={experience.id} className={styles.timelineItem}>
                <div className={styles.timelineMarker} aria-hidden="true">
                  <BriefcaseBusiness size={19} />
                </div>

                <ExperienceCard experience={experience} index={index} />
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.emptyState}>Professional experience records are being prepared.</p>
        )}
      </section>

      <section className={styles.section} aria-labelledby="engineering-experience-title">
        <header className={styles.sectionHeading}>
          <p className={styles.eyebrow}>02 / ENGINEERING EXPERIENCE</p>

          <h2 id="engineering-experience-title">Experience across the technology lifecycle</h2>

          <p>
            Practical areas of engineering experience across software applications, systems,
            infrastructure and collaborative development.
          </p>
        </header>

        <div className={styles.engineeringGrid} data-balanced-grid="three">
          {ENGINEERING_AREAS.map((area, index) => {
            const AreaIcon = area.icon;

            return (
              <article key={area.id} className={styles.engineeringCard}>
                <div className={styles.engineeringHeader}>
                  <div className={styles.engineeringIcon}>
                    <AreaIcon size={24} aria-hidden="true" />
                  </div>

                  <span aria-hidden="true">{formatCount(index + 1)}</span>
                </div>

                <h3>{area.title}</h3>

                <p>{area.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="development-pathway-title">
        <header className={styles.sectionHeading}>
          <p className={styles.eyebrow}>03 / CONTINUOUS DEVELOPMENT</p>

          <h2 id="development-pathway-title">My professional development pathway</h2>

          <p>
            An ongoing approach to learning, applying knowledge and developing stronger engineering
            capabilities.
          </p>
        </header>

        <ol className={styles.pathway} data-balanced-grid="four">
          {DEVELOPMENT_PATHWAY.map((stage, index) => {
            const StageIcon = stage.icon;

            return (
              <li key={stage.id} className={styles.pathwayCard}>
                <div className={styles.pathwayHeader}>
                  <span className={styles.pathwayNumber}>{formatCount(index + 1)}</span>

                  <StageIcon size={27} aria-hidden="true" />
                </div>

                <h3>{stage.title}</h3>

                <p>{stage.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.closing} aria-labelledby="experience-closing-title">
        <div className={styles.closingIcon}>
          <TrendingUp size={30} aria-hidden="true" />
        </div>

        <div className={styles.closingContent}>
          <h2 id="experience-closing-title">Experience is a foundation, not a destination.</h2>

          <p>
            I continue to develop my technical capabilities through professional practice,
            independent projects, academic studies and research-driven exploration.
          </p>
        </div>
      </section>
    </div>
  );
}
