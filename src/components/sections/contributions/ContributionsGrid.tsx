"use client";

import { useState } from "react";

import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  Cloud,
  Code2,
  Database,
  Filter,
  GitBranch,
  Globe,
  Landmark,
  Layers3,
  LockKeyhole,
  Network,
  Search,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

import type { ContributionCategory, ProfessionalContribution } from "@/types/contribution";

import ContributionCard from "./ContributionCard";

import styles from "./ContributionsGrid.module.css";

interface ContributionsGridProps {
  readonly contributions: readonly ProfessionalContribution[];
}

type CategoryFilter = "all" | ContributionCategory;

interface CategoryDefinition {
  readonly id: ContributionCategory;
  readonly label: string;
  readonly shortLabel: string;
  readonly icon: LucideIcon;
}

const CATEGORIES: readonly CategoryDefinition[] = [
  {
    id: "corporate-web",
    label: "Corporate Web",
    shortLabel: "Web Platforms",
    icon: Globe,
  },
  {
    id: "public-sector",
    label: "Public Sector",
    shortLabel: "Public Services",
    icon: Landmark,
  },
  {
    id: "hospitality",
    label: "Hospitality",
    shortLabel: "Hospitality",
    icon: Building2,
  },
  {
    id: "enterprise-systems",
    label: "Enterprise Systems",
    shortLabel: "Enterprise",
    icon: Database,
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    shortLabel: "Cloud Systems",
    icon: Cloud,
  },
  {
    id: "mobile",
    label: "Mobile Engineering",
    shortLabel: "Mobile Apps",
    icon: Smartphone,
  },
];

const ENGINEERING_APPROACH = [
  {
    id: "understand",
    title: "Understand",
    description:
      "Identify business requirements, technical constraints and the purpose of the system.",
    icon: Search,
  },
  {
    id: "develop",
    title: "Develop",
    description:
      "Contribute maintainable application functionality through structured engineering practices.",
    icon: Code2,
  },
  {
    id: "integrate",
    title: "Integrate",
    description: "Connect application components, services, data and infrastructure.",
    icon: Network,
  },
  {
    id: "deliver",
    title: "Deliver",
    description: "Support collaborative testing, deployment and reliable software delivery.",
    icon: GitBranch,
  },
] as const;

function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}

export default function ContributionsGrid({ contributions }: ContributionsGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");

  const visibleContributions =
    selectedCategory === "all"
      ? contributions
      : contributions.filter((contribution) => contribution.category === selectedCategory);

  const activeCategories = CATEGORIES.filter((category) =>
    contributions.some((contribution) => contribution.category === category.id),
  );

  const engineeringAreaCount = new Set(
    contributions.flatMap((contribution) => contribution.engineeringAreas),
  ).size;

  const metrics = [
    {
      id: "contributions",
      label: "Published contributions",
      value: contributions.length,
      icon: GitBranch,
    },
    {
      id: "domains",
      label: "Published domains",
      value: activeCategories.length,
      icon: Layers3,
    },
    {
      id: "areas",
      label: "Engineering areas",
      value: engineeringAreaCount,
      icon: Network,
    },
  ];

  return (
    <div className={styles.page} data-portfolio-section="contributions">
      <section className={styles.hero} aria-labelledby="contributions-page-title">
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>03 / PROFESSIONAL CONTRIBUTIONS</p>

          <h1 id="contributions-page-title">
            Engineering beyond
            <span> the code.</span>
          </h1>

          <p className={styles.heroDescription}>
            Applying software engineering knowledge to practical business requirements,
            collaborative development and reliable digital solutions.
          </p>

          <p className={styles.supportingText}>
            A professional contribution catalogue designed to communicate engineering involvement
            while respecting employer confidentiality and intellectual property.
          </p>

          <div className={styles.heroActions}>
            <a href="#contribution-catalogue" className="button-primary">
              Explore contributions
              <ArrowDown size={17} aria-hidden="true" />
            </a>

            <a href="/experience" className="button-secondary">
              Professional experience
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className={styles.visual}>
          <div className={styles.visualHeader}>
            <span className={styles.indicator} />

            <span>ENGINEERING DOMAINS</span>

            <span className={styles.visualIndex}>03</span>
          </div>

          <div className={styles.network}>
            <div className={styles.networkGrid} aria-hidden="true" />

            <svg
              className={styles.networkLines}
              viewBox="0 0 360 300"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <circle cx="180" cy="150" r="77" className={styles.orbit} />

              <circle cx="180" cy="150" r="112" className={styles.outerOrbit} />

              <path d="M180 150 L60 50" />

              <path d="M180 150 L300 50" />

              <path d="M180 150 L60 150" />

              <path d="M180 150 L300 150" />

              <path d="M180 150 L60 250" />

              <path d="M180 150 L300 250" />
            </svg>

            <div className={styles.networkCore}>
              <Code2 size={32} aria-hidden="true" />

              <strong>Engineering</strong>

              <span>Contribution model</span>
            </div>

            {CATEGORIES.map((category, index) => {
              const CategoryIcon = category.icon;

              return (
                <div
                  key={category.id}
                  className={styles.networkNode}
                  data-network-position={index + 1}
                >
                  <CategoryIcon size={22} aria-hidden="true" />

                  <span>{category.shortLabel}</span>
                </div>
              );
            })}
          </div>

          <figcaption className={styles.visualCaption}>
            Conceptual contribution domains supported by the portfolio catalogue.
          </figcaption>
        </figure>
      </section>

      <section className={styles.metrics} aria-label="Published contribution overview">
        {metrics.map((metric) => {
          const MetricIcon = metric.icon;

          return (
            <article key={metric.id} className={styles.metricCard}>
              <div className={styles.metricIcon}>
                <MetricIcon size={24} aria-hidden="true" />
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
        id="contribution-catalogue"
        className={styles.section}
        aria-labelledby="catalogue-title"
      >
        <header className={styles.sectionHeading}>
          <p className={styles.eyebrow}>01 / CONTRIBUTION CATALOGUE</p>

          <h2 id="catalogue-title">Explore professional contributions</h2>

          <p>Published engineering contributions organised by technology domain.</p>
        </header>

        {contributions.length > 0 ? (
          <>
            <div className={styles.filterPanel}>
              <div className={styles.filterHeading}>
                <Filter size={19} aria-hidden="true" />

                <h3>Filter by domain</h3>
              </div>

              <div className={styles.filters} role="group" aria-label="Contribution categories">
                <button
                  type="button"
                  className={styles.filterButton}
                  aria-pressed={selectedCategory === "all"}
                  data-contribution-filter="all"
                  onClick={() => setSelectedCategory("all")}
                >
                  All contributions
                  <span>{contributions.length}</span>
                </button>

                {activeCategories.map((category) => {
                  const count = contributions.filter(
                    (contribution) => contribution.category === category.id,
                  ).length;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      className={styles.filterButton}
                      aria-pressed={selectedCategory === category.id}
                      data-contribution-filter={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      {category.label}

                      <span>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.resultsHeader}>
              <p role="status" aria-live="polite" data-contribution-result-count>
                Showing {visibleContributions.length} of {contributions.length} contributions
              </p>

              {selectedCategory !== "all" && (
                <button
                  type="button"
                  className={styles.resetButton}
                  onClick={() => setSelectedCategory("all")}
                >
                  Clear filter
                </button>
              )}
            </div>

            <div
              className={styles.contributionGrid}
              data-contribution-grid
              data-balanced-grid="project"
            >
              {visibleContributions.map((contribution) => (
                <ContributionCard key={contribution.id} contribution={contribution} />
              ))}
            </div>
          </>
        ) : (
          <div className={styles.emptyState} data-contribution-empty-state>
            <div className={styles.emptyIcon}>
              <LockKeyhole size={34} aria-hidden="true" />
            </div>

            <p className={styles.emptyEyebrow}>PUBLICATION REVIEW</p>

            <h3>Professional work, responsibly presented.</h3>

            <p>
              Contribution records will appear here once they are approved for public presentation.
              Confidential client information and proprietary implementation details are excluded.
            </p>

            <a href="/experience" className="button-secondary">
              Explore professional experience
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="contribution-approach-title">
        <header className={styles.sectionHeading}>
          <p className={styles.eyebrow}>02 / ENGINEERING APPROACH</p>

          <h2 id="contribution-approach-title">From requirements to delivery</h2>

          <p>
            A structured approach to collaborative software engineering and professional technology
            contributions.
          </p>
        </header>

        <ol className={styles.approachGrid} data-balanced-grid="four">
          {ENGINEERING_APPROACH.map((stage, index) => {
            const StageIcon = stage.icon;

            return (
              <li key={stage.id} className={styles.approachCard}>
                <div className={styles.approachHeader}>
                  <span>{formatCount(index + 1)}</span>

                  <StageIcon size={28} aria-hidden="true" />
                </div>

                <h3>{stage.title}</h3>

                <p>{stage.description}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.confidentiality} aria-labelledby="confidentiality-title">
        <div className={styles.confidentialityIcon}>
          <ShieldCheck size={34} aria-hidden="true" />
        </div>

        <div className={styles.confidentialityContent}>
          <p className={styles.eyebrow}>PROFESSIONAL RESPONSIBILITY</p>

          <h2 id="confidentiality-title">Engineering with integrity</h2>

          <p>
            Professional contributions are presented with respect for employer confidentiality,
            client privacy and intellectual property rights.
          </p>

          <ul>
            <li>No confidential client information.</li>

            <li>No proprietary source code or internal system architecture.</li>

            <li>No unverified performance claims or ownership assertions.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
