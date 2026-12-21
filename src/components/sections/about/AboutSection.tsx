import Image from "next/image";
import Link from "next/link";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  Compass,
  Database,
  FlaskConical,
  GraduationCap,
  Languages,
  Layers3,
  MapPin,
  Network,
  ShieldCheck,
  Target,
  Workflow,
} from "lucide-react";

import { ABOUT_CONTENT } from "@/content/about";
import { PROFILE_CONTENT } from "@/content/profile";

import styles from "./AboutSection.module.css";

type AboutSectionProps = {
  variant?: "summary" | "full";
};

const capabilityDomains = [
  {
    id: "software-engineering",
    number: "01",
    title: "Software Engineering",
    subtitle: "Designing and developing digital systems",
    description:
      "Building software applications through structured development, maintainable architecture and modern engineering practices.",
    technologies: ["Java", "Spring Boot", "Python", "React", "Angular", "TypeScript"],
    icon: Code2,
    tone: "cyan",
  },
  {
    id: "business-analysis",
    number: "02",
    title: "Business & Systems Thinking",
    subtitle: "Connecting technology with business needs",
    description:
      "Understanding business requirements, information systems, stakeholder needs and opportunities for process improvement.",
    technologies: ["Business Analysis", "Requirements", "Process Modelling", "Project Management"],
    icon: Workflow,
    tone: "indigo",
  },
  {
    id: "cloud-devops",
    number: "03",
    title: "Cloud & DevOps",
    subtitle: "Supporting reliable software delivery",
    description:
      "Applying containerisation, version control, deployment practices and infrastructure awareness to software development.",
    technologies: ["Docker", "Git", "Cloud Computing", "Deployment"],
    icon: Cloud,
    tone: "blue",
  },
  {
    id: "research-innovation",
    number: "04",
    title: "Research & Innovation",
    subtitle: "Exploring emerging technology solutions",
    description:
      "Investigating emerging technologies through literature reviews, conceptual frameworks and evidence-driven research.",
    technologies: ["Artificial Intelligence", "Cybersecurity", "Cryptography", "Wearable Systems"],
    icon: FlaskConical,
    tone: "violet",
  },
] as const;

const engineeringWorkflow = [
  {
    id: "understand",
    number: "01",
    title: "Understand",
    subtitle: "Problem & requirements",
    description:
      "Identify the problem, understand stakeholder expectations and define meaningful requirements.",
    icon: Compass,
  },
  {
    id: "architect",
    number: "02",
    title: "Architect",
    subtitle: "Design & planning",
    description:
      "Evaluate technical approaches, structure system components and consider architectural trade-offs.",
    icon: Network,
  },
  {
    id: "engineer",
    number: "03",
    title: "Engineer",
    subtitle: "Build & integrate",
    description:
      "Implement software components, integrate services and develop maintainable digital solutions.",
    icon: Code2,
  },
  {
    id: "validate",
    number: "04",
    title: "Validate",
    subtitle: "Quality & reliability",
    description:
      "Evaluate functionality, accessibility, security, performance and overall software quality.",
    icon: ShieldCheck,
  },
  {
    id: "evolve",
    number: "05",
    title: "Evolve",
    subtitle: "Learn & improve",
    description:
      "Reflect on outcomes, explore improvements and continue developing technical capabilities.",
    icon: BrainCircuit,
  },
] as const;

const factIcons = {
  profession: BriefcaseBusiness,
  specialisation: Layers3,
  education: GraduationCap,
  qualification: BookOpen,
  location: MapPin,
  languages: Languages,
} as const;

const principleIcons = {
  engineering: Code2,
  business: Workflow,
  research: FlaskConical,
  learning: BookOpen,
} as const;

const interestIcons = {
  software: Network,
  "artificial-intelligence": BrainCircuit,
  cybersecurity: ShieldCheck,
  cloud: Cloud,
  "business-information-systems": Workflow,
  data: ChartNoAxesCombined,
} as const;

const identityHighlights = [
  {
    id: "technical",
    label: "Technical Foundation",
    value: "Software Engineering",
    icon: Code2,
  },
  {
    id: "academic",
    label: "Academic Development",
    value: "Business Information Systems",
    icon: GraduationCap,
  },
  {
    id: "systems",
    label: "Engineering Focus",
    value: "Full-Stack & Backend",
    icon: Database,
  },
  {
    id: "innovation",
    label: "Research Direction",
    value: "Emerging Technologies",
    icon: FlaskConical,
  },
] as const;

export default function AboutSection({ variant = "summary" }: AboutSectionProps) {
  const isFullPage = variant === "full";

  const Heading = isFullPage ? "h1" : "h2";

  const Subheading = isFullPage ? "h2" : "h3";

  const CardHeading = isFullPage ? "h3" : "h4";

  const identity = PROFILE_CONTENT.identity;

  const interests = isFullPage ? ABOUT_CONTENT.interests : ABOUT_CONTENT.interests.slice(0, 4);

  return (
    <section
      id="about"
      className={`${styles.about} ${isFullPage ? styles.fullPage : styles.summary}`}
      aria-labelledby="about-title"
      data-portfolio-section="about"
    >
      <header className={styles.sectionHeader}>
        <div className={styles.introductionCopy}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />

            <span>01 / Beyond the Code</span>
          </div>

          <Heading id="about-title" className={styles.heading}>
            Engineering.
            <br />
            Business. <span>Innovation.</span>
          </Heading>

          <p className={styles.subtitle}>
            Building digital solutions at the intersection of technology, business understanding and
            research-driven innovation.
          </p>
        </div>
        {isFullPage && (
          <div className={styles.engineeringSignal} data-about-engineering-signal>
            <span className={styles.signalTitle}>Software engineering workflow</span>
            <ol className={styles.signalNodes}>
              {[
                { title: "Design", icon: Network },
                { title: "Build", icon: Code2 },
                { title: "Validate", icon: ShieldCheck },
                { title: "Deliver", icon: Cloud },
              ].map(({ title, icon: Icon }) => (
                <li key={title}>
                  <Icon size={23} aria-hidden="true" />
                  <span>{title}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </header>

      <div className={styles.identityGrid}>
        <article className={styles.identityCard} aria-labelledby="about-identity-title">
          <div className={styles.cardTopline}>
            <span className={styles.cardLabel}>
              <span className={styles.statusDot} aria-hidden="true" />
              Professional Identity
            </span>
          </div>

          <div className={styles.identityMain}>
            <div className={styles.monogram} data-profile-portrait="about" aria-hidden="true">
              <Image
                src={identity.profileImage}
                alt=""
                fill
                sizes="(max-width: 639px) 96px, 128px"
                className={styles.profilePortrait}
              />
            </div>

            <div className={styles.identityText}>
              <Subheading id="about-identity-title">{identity.name}</Subheading>

              <p className={styles.professionalTitle}>{identity.professionalTitle}</p>

              <p className={styles.location}>
                <MapPin size={15} aria-hidden="true" />
                Sri Lanka
              </p>
            </div>
          </div>

          <p className={styles.identityDescription}>{ABOUT_CONTENT.biography[0]}</p>

          <div className={styles.identityHighlights}>
            {identityHighlights.map((highlight) => {
              const Icon = highlight.icon;

              return (
                <div key={highlight.id} className={styles.highlight}>
                  <div className={styles.highlightIcon}>
                    <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                  </div>

                  <div className={styles.highlightText}>
                    <span>{highlight.label}</span>

                    <strong>{highlight.value}</strong>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.identityFooter}>
            <Languages size={17} strokeWidth={1.6} aria-hidden="true" />

            <span>English &amp; Sinhala</span>
          </div>
        </article>

        <article className={styles.storyCard} aria-labelledby="about-story-title">
          <div className={styles.cardTopline}>
            <span className={styles.cardLabel}>
              <BookOpen size={15} aria-hidden="true" />
              My Story
            </span>
          </div>

          <Subheading id="about-story-title">More than writing code.</Subheading>

          <p className={styles.storyLead}>
            I am interested in understanding how technology works, why businesses need it and how
            emerging ideas can become meaningful digital solutions.
          </p>

          {ABOUT_CONTENT.biography.slice(1, 3).map((paragraph, index) => (
            <p key={`story-${index}`} className={styles.storyParagraph}>
              {paragraph}
            </p>
          ))}

          <details className={styles.biographyDetails}>
            <summary>
              <span>Read my complete professional story</span>

              <ChevronDown size={18} aria-hidden="true" />
            </summary>

            <div className={styles.biographyBody}>
              {[...ABOUT_CONTENT.biography.slice(3), ...ABOUT_CONTENT.extendedBiography].map(
                (paragraph, index) => (
                  <p key={`extended-${index}`}>{paragraph}</p>
                ),
              )}
            </div>
          </details>

          <div className={styles.objective}>
            <Target size={23} strokeWidth={1.6} aria-hidden="true" />

            <div>
              <CardHeading>Professional Direction</CardHeading>

              <p>{ABOUT_CONTENT.careerObjective}</p>
            </div>
          </div>
        </article>
      </div>

      <section className={styles.capabilitiesSection} aria-labelledby="about-capabilities-title">
        <header className={styles.subsectionHeader}>
          <p className={styles.sectionKicker}>02 / Connected Capabilities</p>

          <Subheading id="about-capabilities-title">My multidisciplinary identity</Subheading>

          <p>
            Four connected professional domains that shape how I approach technology, business and
            innovation.
          </p>
        </header>

        <div className={styles.capabilityMap}>
          <div className={styles.mapBackground} aria-hidden="true" />

          <div className={styles.mapCore}>
            <div className={styles.coreIcon}>
              <Network size={32} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <span className={styles.coreLabel}>Connected Professional Domains</span>

            <strong>Engineering Intelligence</strong>

            <p>Technology · Business · Research</p>
          </div>

          <div className={styles.mapConnector} aria-hidden="true">
            <span />

            <ArrowDown size={16} />
          </div>

          <div className={styles.capabilityGrid} data-balanced-grid="four">
            {capabilityDomains.map((domain) => {
              const Icon = domain.icon;

              return (
                <details key={domain.id} className={styles.capabilityCard} data-tone={domain.tone}>
                  <summary className={styles.capabilitySummary}>
                    <div className={styles.capabilityTop}>
                      <div className={styles.capabilityIcon}>
                        <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
                      </div>

                      <span className={styles.cardIndex} aria-hidden="true">
                        {domain.number}
                      </span>
                    </div>

                    <strong className={styles.capabilityTitle}>{domain.title}</strong>

                    <span className={styles.capabilitySubtitle}>{domain.subtitle}</span>

                    <span className={styles.exploreLabel}>
                      Explore domain
                      <ChevronDown size={16} aria-hidden="true" />
                    </span>
                  </summary>

                  <div className={styles.capabilityBody}>
                    <p>{domain.description}</p>

                    <div className={styles.technologyTags}>
                      {domain.technologies.map((technology) => (
                        <span key={technology}>{technology}</span>
                      ))}
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.workflowSection} aria-labelledby="about-workflow-title">
        <header className={styles.subsectionHeader}>
          <p className={styles.sectionKicker}>03 / Engineering Process</p>

          <Subheading id="about-workflow-title">From a problem to a solution</Subheading>

          <p>
            A structured approach to understanding, designing, implementing and improving digital
            systems.
          </p>
        </header>

        <ol className={styles.workflowGrid} data-balanced-grid="four">
          {engineeringWorkflow.map((step) => {
            const Icon = step.icon;

            return (
              <li key={step.id} className={styles.workflowStep}>
                <div className={styles.workflowTop}>
                  <div className={styles.workflowIcon}>
                    <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
                  </div>

                  <span className={styles.workflowNumber}>{step.number}</span>
                </div>

                <CardHeading>{step.title}</CardHeading>

                <span className={styles.workflowSubtitle}>{step.subtitle}</span>

                <p>{step.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {isFullPage && (
        <section className={styles.principlesSection} aria-labelledby="about-principles-title">
          <header className={styles.subsectionHeader}>
            <p className={styles.sectionKicker}>04 / Professional Principles</p>

            <Subheading id="about-principles-title">What guides my work</Subheading>

            <p>
              The principles that influence my technical decisions, professional development and
              research interests.
            </p>
          </header>

          <div className={styles.principleGrid} data-balanced-grid="three">
            {ABOUT_CONTENT.principles.map((principle) => {
              const Icon = principleIcons[principle.id];

              return (
                <article key={principle.id} className={styles.principleCard}>
                  <div className={styles.principleIcon}>
                    <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                  </div>

                  <div className={styles.principleContent}>
                    <CardHeading>{principle.title}</CardHeading>

                    <p>{principle.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className={styles.interestsSection} aria-labelledby="about-interests-title">
        <header className={styles.subsectionHeader}>
          <p className={styles.sectionKicker}>{isFullPage ? "05" : "04"} / Areas of Exploration</p>

          <Subheading id="about-interests-title">
            Beyond conventional software development
          </Subheading>

          <p>
            Technology disciplines that shape my professional interests and ongoing development.
          </p>
        </header>

        <div className={styles.interestGrid} data-balanced-grid="three">
          {interests.map((interest, index) => {
            const Icon = interestIcons[interest.id];

            return (
              <article key={interest.id} className={styles.interestCard}>
                <div className={styles.interestTop}>
                  <div className={styles.interestIcon}>
                    <Icon size={27} strokeWidth={1.5} aria-hidden="true" />
                  </div>

                  <span className={styles.cardIndex}>{String(index + 1).padStart(2, "0")}</span>
                </div>

                <CardHeading>{interest.title}</CardHeading>

                <p>{interest.description}</p>

                <div className={styles.interestFooter}>
                  <span className={styles.interestIndicator} aria-hidden="true" />
                  Area of interest
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {isFullPage && (
        <section className={styles.factsSection} aria-labelledby="about-facts-title">
          <header className={styles.subsectionHeader}>
            <p className={styles.sectionKicker}>06 / Profile Reference</p>

            <Subheading id="about-facts-title">Professional profile at a glance</Subheading>
          </header>

          <dl className={styles.factGrid}>
            {ABOUT_CONTENT.profileFacts.map((fact) => {
              const Icon = factIcons[fact.id];

              return (
                <div key={fact.id} className={styles.fact}>
                  <dt>
                    <span className={styles.factIcon} aria-hidden="true">
                      <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    {fact.label}
                  </dt>

                  <dd>{fact.value}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      <div className={styles.sectionFooter}>
        <div className={styles.footerIcon}>
          <CheckCircle2 size={27} strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className={styles.footerContent}>
          <Subheading>
            {isFullPage ? "Always learning. Always evolving." : "There is more to explore."}
          </Subheading>

          <p>
            {isFullPage
              ? "Continue exploring my portfolio and professional development."
              : "Discover my complete professional identity, interests and engineering principles."}
          </p>
        </div>

        <Link href={isFullPage ? "/" : "/about"} prefetch={false} className={styles.profileLink}>
          {isFullPage && <ArrowLeft size={17} aria-hidden="true" />}

          {isFullPage ? "Back to Home" : "Explore My Profile"}

          {!isFullPage && <ArrowRight size={17} aria-hidden="true" />}
        </Link>
      </div>
    </section>
  );
}
