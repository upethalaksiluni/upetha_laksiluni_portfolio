import Link from "next/link";

import {
  RESEARCH_EVIDENCE_LABELS,
  RESEARCH_IMAGE_KIND_LABELS,
  RESEARCH_METHODOLOGY_LABELS,
  RESEARCH_TECHNOLOGY_USAGE_LABELS,
  RESEARCH_VALIDATION_DESCRIPTIONS,
  RESEARCH_VALIDATION_LABELS,
} from "@/config/research.config";

import type { PublicResearchRecord } from "@/lib/research/research-publication";

import {
  getResearchCategory,
  getResearchStatusLabel,
  getResearchTechnologyLabel,
  getResearchTypeLabel,
} from "@/lib/research/research-utils";

import { ResearchCover } from "./ResearchCover";

import { ResearchGallery } from "./ResearchGallery";

import { getResearchSectionImage, ResearchEditorialLayout } from "./ResearchEditorialLayout";
import { ResearchPaperLink } from "./ResearchPaperAccess";
import type { ResearchImage } from "@/types/research";

import enhancements from "./ResearchEnhancements.module.css";
import styles from "./ResearchDetail.module.css";

import mediaStyles from "./ResearchMedia.module.css";

interface ResearchDetailProps {
  readonly research: PublicResearchRecord;
}

interface TextSectionProps {
  readonly id: string;
  readonly title: string;
  readonly content?: string;
  readonly illustration?: ResearchImage | undefined;
}

interface ListSectionProps {
  readonly id: string;
  readonly title: string;
  readonly items: readonly string[];
  readonly illustration?: ResearchImage | undefined;
}

interface ResearchFact {
  readonly label: string;
  readonly value?: string;
}

function TextSection({ id, title, content, illustration }: TextSectionProps) {
  if (!content?.trim()) {
    return null;
  }

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>

      <ResearchEditorialLayout image={illustration}>
        <p className={styles.prose}>{content}</p>
      </ResearchEditorialLayout>
    </section>
  );
}

function ListSection({ id, title, items, illustration }: ListSectionProps) {
  const visibleItems = [
    ...new Set(items.map((item) => item.trim()).filter((item) => item.length > 0)),
  ];

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>

      <ResearchEditorialLayout image={illustration}>
        <ul className={styles.textList}>
          {visibleItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ResearchEditorialLayout>
    </section>
  );
}

function ResearchFacts({ items }: { readonly items: readonly ResearchFact[] }) {
  const visibleItems = items.filter((item) => item.value?.trim());

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <dl className={styles.facts} data-detail-card-grid="facts">
      {visibleItems.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>

          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ResearchDetail({ research }: ResearchDetailProps) {
  const category = getResearchCategory(research.category);

  const cover = research.coverImage;

  const frameworkDiagramIds = new Set(research.conceptualFramework?.diagramIds ?? []);

  const coverIsFrameworkDiagram = cover !== undefined && frameworkDiagramIds.has(cover.id);

  const hasFrameworkGalleryDiagrams = research.gallery.some((image) =>
    frameworkDiagramIds.has(image.id),
  );

  const academicFacts: readonly ResearchFact[] = [
    {
      label: "Programme",
      value: research.academicContext?.programme,
    },
    {
      label: "Module code",
      value: research.academicContext?.moduleCode,
    },
    {
      label: "Module",
      value: research.academicContext?.moduleName,
    },
    {
      label: "Awarding institution",
      value: research.academicContext?.awardingInstitution,
    },
    {
      label: "Delivery institution",
      value: research.academicContext?.deliveryInstitution,
    },
    {
      label: "Academic year",
      value: research.academicContext?.academicYear,
    },
    {
      label: "Research period",
      value: research.period?.label,
    },
    {
      label: "Start date",
      value: research.period?.startDate,
    },
    {
      label: "End date",
      value: research.period?.endDate,
    },
  ];

  const hasAcademicFacts = academicFacts.some((item) => item.value?.trim());

  return (
    <article
      className={styles.detail}
      data-portfolio-section="research-detail"
      data-research-detail={research.id}
      aria-labelledby="research-detail-title"
    >
      <nav className={styles.breadcrumb} aria-label="Research breadcrumb">
        <ol>
          <li>
            <Link href="/" prefetch={false}>
              Home
            </Link>
          </li>

          <li>
            <Link href="/research" prefetch={false}>
              Research
            </Link>
          </li>

          <li>
            <span aria-current="page">{research.shortTitle || research.title}</span>
          </li>
        </ol>
      </nav>

      <header className={styles.hero}>
        <p className={styles.category}>{category.name}</p>

        <h1 id="research-detail-title">{research.title}</h1>

        {research.subtitle && <p className={styles.subtitle}>{research.subtitle}</p>}

        <p className={styles.summary}>{research.summary}</p>

        {cover && (
          <ResearchCover
            image={{
              id: cover.id,

              src: cover.src,

              alt: cover.alt,

              width: cover.width,

              height: cover.height,

              caption: cover.caption,

              metadata: [
                RESEARCH_IMAGE_KIND_LABELS[cover.kind],

                RESEARCH_EVIDENCE_LABELS[cover.verification],

                ...(coverIsFrameworkDiagram ? ["Referenced in conceptual framework"] : []),
              ].join(" · "),
            }}
          />
        )}

        <ResearchFacts
          items={[
            {
              label: "Research type",
              value: getResearchTypeLabel(research.type),
            },
            {
              label: "Research status",
              value: getResearchStatusLabel(research.status),
            },
            {
              label: "Evidence classification",
              value: RESEARCH_EVIDENCE_LABELS[research.verification],
            },
            {
              label: "Scientific validation",
              value: RESEARCH_VALIDATION_LABELS[research.validation],
            },
          ]}
        />

        <p className={styles.validationNote} data-research-validation-note>
          {RESEARCH_VALIDATION_DESCRIPTIONS[research.validation]}
        </p>
      </header>

      <ResearchPaperLink research={research} />

      {hasAcademicFacts && (
        <section
          id="academic-context"
          className={styles.section}
          aria-labelledby="academic-context-title"
        >
          <h2 id="academic-context-title">Academic and research context</h2>

          <ResearchFacts items={academicFacts} />
        </section>
      )}

      <TextSection
        id="research-overview"
        title="Research overview"
        content={research.description}
        illustration={getResearchSectionImage(research, "overview")}
      />

      <TextSection id="research-abstract" title="Abstract" content={research.abstract} />

      <TextSection
        id="research-background"
        title="Background"
        content={research.background}
        illustration={getResearchSectionImage(research, "background")}
      />

      <TextSection
        id="research-problem"
        title="Research problem"
        content={research.problemStatement}
      />

      <TextSection id="research-aim" title="Research aim" content={research.aim} />

      <ListSection
        id="research-questions"
        title="Research questions"
        items={research.researchQuestions}
      />

      <ListSection
        id="research-objectives"
        title="Research objectives"
        items={research.objectives}
      />

      {research.methodology && (
        <section
          id="research-methodology"
          className={styles.section}
          aria-labelledby="research-methodology-title"
        >
          <h2 id="research-methodology-title">Research methodology</h2>

          <p className={styles.classification}>
            {RESEARCH_METHODOLOGY_LABELS[research.methodology.approach]}
          </p>

          <p className={styles.prose}>{research.methodology.summary}</p>

          {research.methodology.researchDesign && (
            <div className={styles.entry}>
              <h3>Research design</h3>

              <p className={styles.prose}>{research.methodology.researchDesign}</p>
            </div>
          )}

          {research.methodology.dataCollection && (
            <div className={styles.entry}>
              <h3>Data collection</h3>

              <p className={styles.prose}>{research.methodology.dataCollection}</p>
            </div>
          )}

          {research.methodology.analysisApproach && (
            <div className={styles.entry}>
              <h3>Analysis approach</h3>

              <p className={styles.prose}>{research.methodology.analysisApproach}</p>
            </div>
          )}
        </section>
      )}

      {research.technologies.length > 0 && (
        <section
          id="research-technologies"
          className={styles.section}
          aria-labelledby="research-technologies-title"
        >
          <h2 id="research-technologies-title">Relevant technologies</h2>

          <div className={styles.entryGrid} data-detail-card-grid="research-entries">
            {research.technologies.map((technology) => (
              <div className={styles.entry} key={technology.id}>
                <h3>{getResearchTechnologyLabel(technology.id)}</h3>

                <p className={styles.classification}>
                  {RESEARCH_TECHNOLOGY_USAGE_LABELS[technology.usage]}
                </p>

                {technology.description && <p className={styles.prose}>{technology.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {research.literatureOverview.length > 0 && (
        <section
          id="literature-overview"
          className={styles.section}
          aria-labelledby="literature-overview-title"
        >
          <h2 id="literature-overview-title">Literature overview</h2>

          {research.literatureOverview.map((item) => (
            <div className={styles.entry} key={item.id}>
              <h3>{item.title}</h3>

              <p className={styles.prose}>{item.description}</p>
            </div>
          ))}
        </section>
      )}

      {research.conceptualFramework && (
        <section
          id="conceptual-framework"
          className={styles.section}
          aria-labelledby="conceptual-framework-title"
        >
          <h2 id="conceptual-framework-title">Conceptual framework</h2>
          <ResearchEditorialLayout image={getResearchSectionImage(research, "framework")}>
            <div className={styles.entry}>
              <h3>{research.conceptualFramework.title}</h3>

              <p className={styles.prose}>{research.conceptualFramework.description}</p>
            </div>

            {(coverIsFrameworkDiagram || hasFrameworkGalleryDiagrams) && (
              <div className={mediaStyles.frameworkLinks}>
                {coverIsFrameworkDiagram && (
                  <a href="#research-cover">View framework cover image</a>
                )}

                {hasFrameworkGalleryDiagrams && (
                  <a href="#research-gallery">View framework diagrams in research gallery</a>
                )}
              </div>
            )}
          </ResearchEditorialLayout>
        </section>
      )}

      <ResearchGallery research={research} />

      {research.findings.length > 0 && (
        <section
          id="research-findings"
          className={styles.section}
          aria-labelledby="research-findings-title"
        >
          <h2 id="research-findings-title">Research findings</h2>

          {research.findings.map((finding) => (
            <div className={styles.entry} key={finding.id}>
              <h3>{finding.title}</h3>

              <p className={styles.classification}>
                {RESEARCH_VALIDATION_LABELS[finding.validation]}
                {" · "}
                {RESEARCH_EVIDENCE_LABELS[finding.verification]}
              </p>

              <p className={styles.prose}>{finding.description}</p>
            </div>
          ))}
        </section>
      )}

      {research.evidence.length > 0 && (
        <section
          id="research-evidence"
          className={styles.section}
          aria-labelledby="research-evidence-title"
        >
          <h2 id="research-evidence-title">Research evidence</h2>

          {research.evidence.map((item) => (
            <div className={styles.entry} key={item.id}>
              <h3>{item.title}</h3>

              <p className={styles.classification}>{RESEARCH_EVIDENCE_LABELS[item.verification]}</p>

              <p className={styles.prose}>{item.description}</p>
            </div>
          ))}
        </section>
      )}

      {[
        research.limitations,
        research.ethicalConsiderations,
        research.safetyConsiderations,
        research.futureWork,
      ].some((items) => items.some((item) => item.trim())) && (
        <div className={enhancements.considerationsGrid} data-research-considerations>
          <ListSection
            id="research-limitations"
            title="Research limitations"
            items={research.limitations}
            illustration={getResearchSectionImage(research, "limitations")}
          />

          <ListSection
            id="ethical-considerations"
            title="Ethical considerations"
            items={research.ethicalConsiderations}
          />

          <ListSection
            id="safety-considerations"
            title="Safety considerations"
            items={research.safetyConsiderations}
          />

          <ListSection
            id="future-work"
            title="Future work"
            items={research.futureWork}
            illustration={getResearchSectionImage(research, "future-work")}
          />
        </div>
      )}

      <footer className={styles.footer}>
        <Link href="/research" prefetch={false} className="button-primary">
          Back to research catalogue
        </Link>
      </footer>
    </article>
  );
}
