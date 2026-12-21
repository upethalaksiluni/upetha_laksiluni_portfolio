import Link from "next/link";

import { CredentialExcerpt } from "./CredentialExcerpt";
import excerptStyles from "./CredentialExcerpt.module.css";

import {
  CREDENTIAL_GROUPS,
  CREDENTIAL_RECORDS,
  CREDENTIAL_STATUS_LABELS,
  EVIDENCE_LABELS,
  formatAcademicDate,
  getCredentialsByCategory,
} from "@/content/academic.server";

import type { CredentialRecord } from "@/types/academic";

import styles from "../education/AcademicPortfolio.module.css";

function CredentialCard({ credential }: { readonly credential: CredentialRecord }) {
  return (
    <article
      id={credential.id}
      className={`${styles.credentialCard} ${excerptStyles.layout}`}
      data-credential-record={credential.id}
      data-evidence={credential.evidence}
    >
      <div className={excerptStyles.content}>
        <div className={styles.cardTop}>
          <span className={styles.status} data-status={credential.status}>
            {CREDENTIAL_STATUS_LABELS[credential.status]}
          </span>
        </div>

        <h3>{credential.title}</h3>

        <p className={styles.institution}>{credential.issuer}</p>

        {credential.institution && <p className={styles.secondary}>{credential.institution}</p>}

        <p className={styles.description}>{credential.description}</p>

        <dl className={styles.credentialFacts}>
          {credential.classification && (
            <div>
              <dt>Classification</dt>
              <dd>{credential.classification}</dd>
            </div>
          )}

          {credential.period && (
            <div>
              <dt>Training period</dt>
              <dd>{credential.period}</dd>
            </div>
          )}

          {credential.completionDate && (
            <div>
              <dt>
                {credential.evidence === "self-reported"
                  ? "Reported completion"
                  : "Completion date"}
              </dt>

              <dd>
                <time dateTime={credential.completionDate}>
                  {formatAcademicDate(credential.completionDate)}
                </time>
              </dd>
            </div>
          )}

          {credential.issueDate && (
            <div>
              <dt>
                {credential.category === "professional-training"
                  ? "Participation letter issued"
                  : "Award date"}
              </dt>

              <dd>
                <time dateTime={credential.issueDate}>
                  {formatAcademicDate(credential.issueDate)}
                </time>
              </dd>
            </div>
          )}

          {credential.durationHours && (
            <div>
              <dt>Training duration</dt>
              <dd>{credential.durationHours} hours</dd>
            </div>
          )}
        </dl>

        <div className={styles.credentialLearning}>
          <h4>Learning areas</h4>

          <ul className={styles.chips}>
            {credential.learningAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </div>

        <div className={styles.credentialEvidence}>
          <strong>{EVIDENCE_LABELS[credential.evidence]}</strong>

          <p>
            {credential.documentStatus === "private"
              ? "Complete supporting documents are held privately. Only approved previews are publicly displayed."
              : "Original certificate review pending."}
          </p>
        </div>
      </div>
      <CredentialExcerpt credentialId={credential.id} />
    </article>
  );
}

export function CredentialsCatalogue() {
  const reviewed = CREDENTIAL_RECORDS.filter(
    (credential) => credential.evidence === "document-reviewed",
  ).length;

  const reported = CREDENTIAL_RECORDS.filter(
    (credential) => credential.evidence === "self-reported",
  ).length;

  return (
    <div className={styles.page} data-credentials-page>
      <section className={styles.hero}>
        <div>
          <h1>Credentials</h1>

          <p className={styles.heroDescription}>
            Academic qualifications, professional training and continuing technical learning,
            classified according to available supporting evidence.
          </p>
        </div>

        <dl className={styles.heroStats}>
          <div>
            <dt>Document reviewed</dt>
            <dd>{reviewed}</dd>
          </div>

          <div>
            <dt>Reported course learning</dt>
            <dd>{reported}</dd>
          </div>
        </dl>
      </section>

      <nav className={styles.categoryNavigation} aria-label="Credential categories">
        {CREDENTIAL_GROUPS.map((group) => (
          <a key={group.id} href={`#${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>

      {CREDENTIAL_GROUPS.map((group) => {
        const credentials = getCredentialsByCategory(group.id);

        if (credentials.length === 0) return null;

        return (
          <section
            id={group.id}
            key={group.id}
            className={styles.credentialGroup}
            aria-labelledby={`${group.id}-title`}
          >
            <div className={styles.sectionHeading}>
              <h2 id={`${group.id}-title`}>{group.title}</h2>

              <p>{group.description}</p>
            </div>

            <div className={styles.credentialGrid} data-balanced-grid="credentials">
              {credentials.map((credential) => (
                <CredentialCard key={credential.id} credential={credential} />
              ))}
            </div>
          </section>
        );
      })}

      <section className={styles.related} aria-labelledby="academic-background">
        <div>
          <h2 id="academic-background">Academic background</h2>

          <p>View academic progression and relevant modules.</p>
        </div>

        <Link href="/education" className="button-secondary" prefetch={false}>
          View education
        </Link>
      </section>
    </div>
  );
}
