import { PageIllustration } from "@/components/ui/PageIllustration";

import {
  ArrowDown,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Network,
  Sparkles,
} from "lucide-react";

import { SKILL_CLASSIFICATIONS } from "@/config/skills.config";

import {
  getFeaturedSkills,
  getPublicSkills,
  getPublicSkillEvidence,
  getSkillCatalogueStatistics,
} from "@/lib/skills/skill-utils";

import type { ProfessionalSkill, SkillClassification } from "@/types/skill";

import { SkillCard } from "./SkillCard";
import { SkillsMetrics } from "./SkillsMetrics";
import { SkillsCatalogue } from "./SkillsCatalogue";

import styles from "./SkillsDashboard.module.css";

interface SkillsDashboardProps {
  readonly skills: readonly ProfessionalSkill[];
}

const CLASSIFICATION_DETAILS = {
  professional: {
    label: "Professional Experience",
    description: "Capabilities associated with professional working environments.",
    icon: BriefcaseBusiness,
  },
  project: {
    label: "Project Experience",
    description: "Technologies and practices applied through software projects.",
    icon: Code2,
  },
  "academic-research": {
    label: "Academic & Research Knowledge",
    description: "Knowledge developed through education and conceptual research.",
    icon: GraduationCap,
  },
  developing: {
    label: "Currently Developing",
    description: "Capabilities being actively learned and improved.",
    icon: BookOpen,
  },
} satisfies Record<
  SkillClassification,
  {
    label: string;
    description: string;
    icon: typeof Code2;
  }
>;

export function SkillsDashboard({ skills }: SkillsDashboardProps) {
  const publicSkills = getPublicSkills(skills);

  const statistics = getSkillCatalogueStatistics(publicSkills);

  const featuredSkills = getFeaturedSkills(publicSkills, 18);

  const catalogueSkills = publicSkills.map((skill) => ({
    ...skill,
    evidence: getPublicSkillEvidence(skill),
  }));

  return (
    <div className={styles.dashboard} data-portfolio-section="skills">
      <section className={styles.hero} aria-labelledby="skills-page-title">
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <Code2 size={16} aria-hidden="true" />
            Professional capabilities
          </span>

          <h1 id="skills-page-title">Skills &amp; Expertise</h1>

          <p className={styles.heroSubtitle}>
            Engineering knowledge. Practical capabilities. Continuous development.
          </p>

          <p className={styles.heroDescription}>
            A structured overview of my technical, professional, academic and research capabilities
            across software engineering, digital systems and emerging technologies.
          </p>

          <a href="#skills-catalogue" className="button-primary">
            Explore skills catalogue
            <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>

        <div className={styles.capabilityPanel}>
          <div className={styles.panelHeading}>
            <span className={styles.panelIcon}>
              <Network size={24} aria-hidden="true" />
            </span>

            <div>
              <span className={styles.smallLabel}>Capability architecture</span>

              <h2>Engineering knowledge system</h2>
            </div>
          </div>

          <div className={styles.capabilityCore}>
            <span className={styles.coreSymbol}>
              <Code2 size={34} strokeWidth={1.5} aria-hidden="true" />
            </span>

            <strong>Software Engineering</strong>

            <p>Technology, systems and problem-solving</p>
          </div>

          <div className={styles.domainGrid}>
            {[
              "Full-Stack Development",
              "Backend & Architecture",
              "Cloud & DevOps",
              "Research & Innovation",
            ].map((domain) => (
              <div key={domain} className={styles.domain}>
                <span className={styles.domainDot} aria-hidden="true" />

                <span>{domain}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SkillsMetrics statistics={statistics} />

      <section className={styles.section} aria-labelledby="skills-featured-title">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>
            <Sparkles size={16} aria-hidden="true" />
            Technical focus
          </span>

          <h2 id="skills-featured-title">Featured capabilities</h2>

          <p>
            Selected technologies and engineering capabilities relevant to my professional
            development.
          </p>
        </div>

        <div className={styles.featuredGrid} data-featured-skills data-balanced-grid="skills">
          {featuredSkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="skills-classification-title">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>Experience context</span>

          <h2 id="skills-classification-title">Understanding my capabilities</h2>

          <p>
            Each skill is classified according to its reported learning or application context,
            rather than an arbitrary percentage.
          </p>
        </div>

        <div className={styles.classificationGrid} data-balanced-grid="four">
          {SKILL_CLASSIFICATIONS.map((classification) => {
            const details = CLASSIFICATION_DETAILS[classification.id];

            const Icon = details.icon;

            const count = statistics.classificationCounts[classification.id];

            return (
              <article
                key={classification.id}
                className={styles.classificationCard}
                data-classification={classification.id}
              >
                <div className={styles.classificationTop}>
                  <Icon size={23} aria-hidden="true" />

                  <strong>{count}</strong>
                </div>

                <h3>{details.label}</h3>

                <p>{details.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <SkillsCatalogue skills={catalogueSkills} />

      <section className={styles.learningNote} aria-labelledby="skills-learning-title">
        <div className={styles.learningCopy}>
          <span className={styles.learningIcon}>
            <GraduationCap size={30} aria-hidden="true" />
          </span>

          <div>
            <h2 id="skills-learning-title">Continuous professional development</h2>

            <p>
              My capabilities continue to develop through professional work, independent projects,
              university studies and research. Future learning objectives are maintained separately
              and are not counted as acquired skills.
            </p>
          </div>
        </div>
        <PageIllustration kind="skills" />
      </section>
    </div>
  );
}
