import { EducationCarousel } from "@/components/ui/EducationCarousel";
import { PageIllustration } from "@/components/ui/PageIllustration";

import Link from "next/link";

import {
  ACADEMIC_RECORDS,
  ACADEMIC_STATUS_LABELS,
  CREDENTIAL_RECORDS,
  CREDENTIAL_STATUS_LABELS,
  EVIDENCE_LABELS,
  formatAcademicDate,
} from "@/content/academic.server";

import type { AcademicRecord } from "@/types/academic";

import styles from "./AcademicPortfolio.module.css";

function AcademicCard({ record }: { readonly record: AcademicRecord }) {
  return (
    <article id={record.id} className={styles.card} data-academic-record={record.id}>
      <div className={styles.cardMain}>
        <div className={styles.cardTop}>
          <span className={styles.status} data-status={record.status}>
            {ACADEMIC_STATUS_LABELS[record.status]}
          </span>

          <span className={styles.evidence}>{EVIDENCE_LABELS[record.evidence]}</span>
        </div>

        <h3>{record.title}</h3>

        <p className={styles.institution}>{record.institution}</p>

        {record.deliveryInstitution && (
          <p className={styles.secondary}>{record.deliveryInstitution}</p>
        )}

        <p className={styles.period}>{record.period}</p>

        <p className={styles.description}>{record.description}</p>

        {(record.classification || record.credits || record.awardDate) && (
          <dl className={styles.facts}>
            {record.classification && (
              <div>
                <dt>Classification</dt>
                <dd>{record.classification}</dd>
              </div>
            )}

            {record.credits && (
              <div>
                <dt>Academic credits</dt>
                <dd>{record.credits}</dd>
              </div>
            )}

            {record.awardDate && (
              <div>
                <dt>Official award date</dt>
                <dd>
                  <time dateTime={record.awardDate}>{formatAcademicDate(record.awardDate)}</time>
                </dd>
              </div>
            )}
          </dl>
        )}

        {record.credentialId && (
          <Link
            href={`/credentials#${record.credentialId}`}
            className="button-secondary"
            prefetch={false}
          >
            View credential information
          </Link>
        )}
      </div>

      {record.modules.length > 0 && (
        <div className={styles.learningPanel}>
          <h4>Relevant academic modules</h4>

          <ul className={styles.learningList}>
            {record.modules.map((module) => (
              <li key={module}>{module}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export function EducationOverview() {
  const completed = ACADEMIC_RECORDS.filter((record) => record.status === "completed").length;

  const ongoing = ACADEMIC_RECORDS.filter((record) => record.status === "in-progress").length;

  const diploma = ACADEMIC_RECORDS.find((record) => record.id === "higher-diploma");

  return (
    <div className={styles.page} data-education-page>
      <section className={styles.hero}>
        <div>
          <h1>Education</h1>

          <p className={styles.heroDescription}>
            Academic qualifications, software engineering foundations and continuing study in
            business information systems and intelligent technologies.
          </p>

          <dl className={styles.heroStats} data-balanced-grid="three-compact">
            <div>
              <dt>Awarded qualifications</dt>
              <dd>{completed}</dd>
            </div>

            <div>
              <dt>Current degree</dt>
              <dd>{ongoing}</dd>
            </div>

            {diploma?.credits && (
              <div>
                <dt>Diploma credits</dt>
                <dd>{diploma.credits}</dd>
              </div>
            )}
          </dl>
        </div>
        <PageIllustration kind="education" />
      </section>

      <section aria-labelledby="academic-qualifications">
        <div className={styles.sectionHeading}>
          <h2 id="academic-qualifications">Academic qualifications</h2>
        </div>

        <ol className={styles.timeline}>
          {ACADEMIC_RECORDS.map((record) => (
            <li className={styles.timelineItem} key={record.id}>
              <AcademicCard record={record} />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="other-education-title">
        <div className={styles.sectionHeading}>
          <h2 id="other-education-title">Additional qualifications and professional training</h2>
          <p>University of Moratuwa, AWS Academy and Alison learning records.</p>
        </div>
        <EducationCarousel
          items={CREDENTIAL_RECORDS.filter((record) => record.category !== "academic").map(
            (record) => ({
              id: record.id,
              content: (
                <article className={styles.learningCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.status} data-status={record.status}>
                      {CREDENTIAL_STATUS_LABELS[record.status]}
                    </span>
                    <span className={styles.evidence}>{EVIDENCE_LABELS[record.evidence]}</span>
                  </div>
                  <h3>{record.title}</h3>
                  <p className={styles.institution}>{record.issuer}</p>
                  {record.institution && <p className={styles.secondary}>{record.institution}</p>}
                  {record.durationHours && (
                    <p className={styles.period}>{record.durationHours} hours</p>
                  )}
                  {record.completionDate && (
                    <p className={styles.period}>
                      <time dateTime={record.completionDate}>
                        {formatAcademicDate(record.completionDate)}
                      </time>
                    </p>
                  )}
                  <p className={styles.description}>{record.description}</p>
                  <Link
                    href={`/credentials#${record.id}`}
                    className="button-secondary"
                    prefetch={false}
                    aria-label={`View credential information: ${record.title}`}
                  >
                    View credential information
                  </Link>
                </article>
              ),
            }),
          )}
        />
      </section>

      <section className={styles.related} aria-labelledby="professional-development">
        <div>
          <h2 id="professional-development">Professional development</h2>

          <p>
            Explore professional training and credential information alongside academic
            qualifications.
          </p>
        </div>

        <Link href="/credentials" className="button-primary" prefetch={false}>
          Explore credentials
        </Link>
      </section>
    </div>
  );
}
