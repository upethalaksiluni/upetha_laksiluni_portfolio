import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Layers3,
  GitBranch,
  GraduationCap,
  Award,
  Users,
} from "lucide-react";

import AnimatedSection from "@/components/animations/AnimatedSection";
import FadeIn from "@/components/animations/FadeIn";
import Reveal from "@/components/animations/Reveal";
import StaggerContainer from "@/components/animations/StaggerContainer";
import StaggerItem from "@/components/animations/StaggerItem";
import SectionHeading from "@/components/ui/SectionHeading";
import { PROJECTS } from "@/content/projects";
import { getPublishedContributions } from "@/content/contributions";
import { getPublicResearchCatalogue } from "@/content/research/public.server";
import { getPublicProjects, getProjectStatus } from "@/lib/projects/project-utils";
import { getResearchStatusLabel } from "@/lib/research/research-utils";
import HomeServices from "./HomeServices";
import styles from "./HomeHighlights.module.css";

const links = [
  {
    id: "experience",
    title: "Experience",
    description: "Employment history, responsibilities and practical engineering work.",
    href: "/experience",
    icon: BriefcaseBusiness,
  },
  {
    id: "skills",
    title: "Skills",
    description: "Technical skills and multidisciplinary capabilities.",
    href: "/skills",
    icon: Layers3,
  },
  {
    id: "contributions",
    title: "Contributions",
    description: "Generalised professional engineering contributions across technology domains.",
    href: "/contributions",
    icon: GitBranch,
  },
  {
    id: "education",
    title: "Education",
    description: "Academic qualifications and ongoing studies.",
    href: "/education",
    icon: GraduationCap,
  },
  {
    id: "credentials",
    title: "Credentials",
    description: "Professional certificates and learning achievements.",
    href: "/credentials",
    icon: Award,
  },
  {
    id: "leadership",
    title: "Leadership",
    description: "Collaborative activities and leadership experience.",
    href: "/leadership",
    icon: Users,
  },
] as const;

const selectedProjects = ["skillbridge-ai", "trello-whatsapp-automation", "professional-portfolio"];

export default function HomeHighlights() {
  const publicProjects = getPublicProjects(PROJECTS);
  const projects = selectedProjects.flatMap((id) =>
    publicProjects.filter((project) => project.id === id),
  );
  const research = getPublicResearchCatalogue();
  const contributionCount = getPublishedContributions().length;

  return (
    <>
      <AnimatedSection
        id="portfolio-overview"
        labelledBy="portfolio-overview-title"
        className="home-overview-section"
        animate={false}
      >
        <Reveal preset="fade-up" distance={12}>
          <SectionHeading
            id="portfolio-overview-title"
            title="Professional portfolio"
            description="Explore my engineering background, capabilities and academic development."
          />
        </Reveal>
        <StaggerContainer
          className="home-overview-grid"
          balancedCards
          staggerChildren={0.08}
          delayChildren={0}
        >
          {links.map(({ id, title, description, href, icon: Icon }) => (
            <StaggerItem key={id} preset="fade-up" distance={12}>
              <article className="home-overview-card" data-home-overview-card={id}>
                <div className="home-overview-card-icon" aria-hidden="true">
                  <Icon size={24} strokeWidth={1.7} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                {id === "contributions" && (
                  <p className={styles.status}>{contributionCount} published domains</p>
                )}
                <Link
                  href={href}
                  prefetch={false}
                  className={styles.textLink}
                  aria-label={"Explore " + title}
                >
                  Explore <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
        <FadeIn>
          <div className={styles.quickLinks}>
            <Link href="/resume" className="button-primary" prefetch={false}>
              View and download CVs
            </Link>
            <Link href="/github" className="button-secondary" prefetch={false}>
              Explore GitHub repositories
            </Link>
          </div>
        </FadeIn>
      </AnimatedSection>
      <section id="home-projects" className={styles.section} aria-labelledby="home-projects-title">
        <SectionHeading
          id="home-projects-title"
          title="Selected projects"
          description="Software engineering projects, prototypes and development work."
          actions={
            <Link href="/projects" prefetch={false} className="button-secondary">
              All projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
        <div className={styles.grid} data-balanced-grid="three">
          {projects.map((project) => (
            <article key={project.id} className={styles.project} data-home-project={project.id}>
              {project.coverImage && (
                <Image
                  src={project.coverImage.src}
                  alt={project.coverImage.alt}
                  width={project.coverImage.width}
                  height={project.coverImage.height}
                  sizes="(max-width: 750px) 100vw, 30vw"
                  className={styles.cover}
                />
              )}
              <div className={styles.body}>
                <p className={styles.status}>
                  {getProjectStatus(project.status)?.label ?? project.status}
                </p>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <Link
                  className={styles.textLink}
                  href={"/projects/" + project.slug}
                  prefetch={false}
                  aria-label={"View project: " + project.title}
                >
                  View project <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="home-research" className={styles.section} aria-labelledby="home-research-title">
        <SectionHeading
          id="home-research-title"
          title="Research and innovation"
          description="Explore the publicly presented research topics and their current stages."
          actions={
            <Link href="/research" prefetch={false} className="button-secondary">
              All research <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
        <div className={styles.grid} data-balanced-grid="three">
          {research.map((record) => (
            <article key={record.id} className={styles.research} data-home-research={record.id}>
              <p className={styles.status}>{getResearchStatusLabel(record.status)}</p>
              <h3>{record.title}</h3>
              <p>{record.summary}</p>
              <Link
                href={"/research/" + record.slug}
                prefetch={false}
                className={styles.textLink}
                aria-label={"Explore research: " + record.title}
              >
                Explore research <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <HomeServices />
    </>
  );
}
