"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  RESEARCH_EVIDENCE_LABELS,
  RESEARCH_IMAGE_KIND_LABELS,
  RESEARCH_VALIDATION_LABELS,
} from "@/config/research.config";

import type { PublicResearchRecord } from "@/lib/research/research-publication";

import {
  getResearchCategory,
  getResearchStatusLabel,
  getResearchTechnologyLabel,
  getResearchTypeLabel,
} from "@/lib/research/research-utils";

import styles from "./ResearchDirectory.module.css";

interface ResearchCardProps {
  readonly research: PublicResearchRecord;
}

export function ResearchCard({ research }: ResearchCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const cover = research.coverImage;

  const hasCover = cover !== undefined && failedImage !== cover.src;

  const category = getResearchCategory(research.category);

  return (
    <article className={styles.card} aria-label={research.title} data-research-card={research.id}>
      <div className={styles.cover}>
        {hasCover && cover ? (
          <Image
            src={cover.src}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            sizes="(max-width: 700px) 100vw, 50vw"
            className={styles.coverImage}
            onError={() => setFailedImage(cover.src)}
          />
        ) : (
          <div className={styles.coverFallback}>
            <span>No cover image available.</span>
          </div>
        )}
      </div>

      <div className={styles.cardContent}>
        {hasCover && cover && (
          <p className={styles.imageKind}>{RESEARCH_IMAGE_KIND_LABELS[cover.kind]}</p>
        )}

        <div className={styles.cardMetadata}>
          <span className={styles.category}>{category.name}</span>

          {research.featured && <span className={styles.featuredLabel}>Featured research</span>}
        </div>

        <h3 className={styles.cardTitle}>{research.title}</h3>

        <p className={styles.cardSummary}>{research.summary}</p>

        <dl className={styles.classifications}>
          <div>
            <dt>Research type</dt>

            <dd>{getResearchTypeLabel(research.type)}</dd>
          </div>

          <div>
            <dt>Research status</dt>

            <dd>{getResearchStatusLabel(research.status)}</dd>
          </div>

          <div>
            <dt>Evidence</dt>

            <dd>{RESEARCH_EVIDENCE_LABELS[research.verification]}</dd>
          </div>

          <div>
            <dt>Scientific validation</dt>

            <dd>{RESEARCH_VALIDATION_LABELS[research.validation]}</dd>
          </div>
        </dl>

        {research.technologies.length > 0 && (
          <div className={styles.technologySection}>
            <h4>Research technologies</h4>

            <ul className={styles.technologyList} aria-label="Research technologies">
              {research.technologies.map((technology) => (
                <li key={technology.id}>{getResearchTechnologyLabel(technology.id)}</li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href={`/research/${research.slug}`}
          className="button-primary"
          prefetch={false}
          aria-label={`Explore research: ${research.title}`}
          data-research-detail-link={research.id}
        >
          Explore Research
        </Link>
      </div>
    </article>
  );
}
