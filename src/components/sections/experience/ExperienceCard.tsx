import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Code2,
  GraduationCap,
  MapPin,
} from "lucide-react";

import type { EmploymentType, ProfessionalExperience } from "@/types/experience";

import styles from "./ExperienceCard.module.css";

interface ExperienceCardProps {
  readonly experience: ProfessionalExperience;
  readonly index: number;
}

const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  "full-time": "Full-time",
  internship: "Internship",
  leadership: "Technology Leadership",
  contract: "Contract",
  "part-time": "Part-time",
};

export default function ExperienceCard({ experience, index }: ExperienceCardProps) {
  const RoleIcon = experience.employmentType === "internship" ? GraduationCap : BriefcaseBusiness;

  const headingId = `experience-${experience.id}-title`;

  return (
    <article
      className={styles.card}
      aria-labelledby={headingId}
      data-experience-card={experience.id}
    >
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.roleIcon}>
            <RoleIcon size={26} aria-hidden="true" />
          </div>

          <div className={styles.identityContent}>
            <p className={styles.organisation}>{experience.organisation}</p>

            <h3 id={headingId} className={styles.position}>
              {experience.position}
            </h3>
          </div>
        </div>

        <span className={styles.index} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className={styles.metadata}>
        <span className={styles.metadataItem}>
          <CalendarDays size={15} aria-hidden="true" />
          {experience.dateLabel}
        </span>

        <span className={styles.metadataItem}>
          <MapPin size={15} aria-hidden="true" />
          {experience.location}
        </span>

        <span className={styles.employmentType}>
          {EMPLOYMENT_LABELS[experience.employmentType]}
        </span>
      </div>

      <p className={styles.summary}>{experience.summary}</p>

      <div className={styles.capabilities}>
        <div className={styles.capabilityHeading}>
          <Code2 size={17} aria-hidden="true" />

          <h4>Technical capabilities</h4>
        </div>

        <ul className={styles.tags}>
          {experience.capabilities.map((capability) => (
            <li key={capability} className={styles.tag}>
              {capability}
            </li>
          ))}
        </ul>
      </div>

      <details className={styles.details} data-experience-details>
        <summary className={styles.detailsSummary}>
          <span className={styles.detailsLabel}>
            <ArrowUpRight size={18} aria-hidden="true" />
            Responsibilities and experience
          </span>

          <ChevronDown className={styles.chevron} size={19} aria-hidden="true" />
        </summary>

        <div className={styles.detailsContent}>
          <ul className={styles.responsibilities}>
            {experience.responsibilities.map((responsibility) => (
              <li key={responsibility}>
                <CheckCircle2 size={17} aria-hidden="true" />

                <span>{responsibility}</span>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </article>
  );
}
