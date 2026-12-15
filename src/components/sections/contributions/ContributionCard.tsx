import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Database,
  Globe,
  Landmark,
  Layers3,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

import type { ContributionCategory, ProfessionalContribution } from "@/types/contribution";

import styles from "./ContributionCard.module.css";

interface ContributionCardProps {
  readonly contribution: ProfessionalContribution;
}

const CATEGORY_ICONS: Record<ContributionCategory, LucideIcon> = {
  "corporate-web": Globe,
  "public-sector": Landmark,
  hospitality: Building2,
  "enterprise-systems": Database,
  cloud: Cloud,
  mobile: Smartphone,
};

const CATEGORY_LABELS: Record<ContributionCategory, string> = {
  "corporate-web": "Corporate Web Engineering",
  "public-sector": "Public-Sector Technology",
  hospitality: "Hospitality Technology",
  "enterprise-systems": "Enterprise Systems",
  cloud: "Cloud & DevOps",
  mobile: "Mobile Engineering",
};

export default function ContributionCard({ contribution }: ContributionCardProps) {
  const CategoryIcon = CATEGORY_ICONS[contribution.category];

  const headingId = `contribution-${contribution.id}-title`;

  return (
    <article
      className={styles.card}
      aria-labelledby={headingId}
      data-contribution-card={contribution.id}
      data-contribution-category={contribution.category}
    >
      <div className={styles.header}>
        <div className={styles.categoryIcon}>
          <CategoryIcon size={29} aria-hidden="true" />
        </div>

        <div className={styles.recordNumber}>
          <span>DOMAIN</span>

          <strong>{String(contribution.displayOrder).padStart(2, "0")}</strong>
        </div>
      </div>

      <p className={styles.category}>{CATEGORY_LABELS[contribution.category]}</p>

      <h3 id={headingId} className={styles.title}>
        {contribution.title}
      </h3>

      <div className={styles.organisation}>
        <Building2 size={15} aria-hidden="true" />

        <span>{contribution.organisation}</span>
      </div>

      <p className={styles.summary}>{contribution.summary}</p>

      <div className={styles.engineering}>
        <div className={styles.engineeringHeading}>
          <Layers3 size={17} aria-hidden="true" />

          <h4>Engineering areas</h4>
        </div>

        <ul className={styles.tags}>
          {contribution.engineeringAreas.map((area) => (
            <li key={area} className={styles.tag}>
              {area}
            </li>
          ))}
        </ul>
      </div>

      <details className={styles.details} data-contribution-details>
        <summary className={styles.detailsSummary}>
          <span className={styles.detailsLabel}>
            <ArrowUpRight size={18} aria-hidden="true" />
            Explore engineering details
          </span>

          <ChevronDown className={styles.chevron} size={19} aria-hidden="true" />
        </summary>

        <div className={styles.detailsContent}>
          <h4>Contribution scope</h4>

          <p>
            This contribution represents professional engineering involvement within a collaborative
            software development environment.
          </p>

          <ul className={styles.areaList}>
            {contribution.engineeringAreas.map((area) => (
              <li key={area}>
                <CheckCircle2 size={16} aria-hidden="true" />

                <span>{area}</span>
              </li>
            ))}
          </ul>

          {contribution.experienceIds.length > 0 && (
            <div className={styles.experienceLink}>
              <a href="/experience" className="button-secondary">
                Related professional experience
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </details>

      <div className={styles.footer}>
        <ShieldCheck size={16} aria-hidden="true" />

        <span>Generalised professional contribution</span>
      </div>
    </article>
  );
}
