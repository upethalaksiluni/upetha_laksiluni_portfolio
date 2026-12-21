import Image from "next/image";

import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileCheck2,
  Layers3,
  Network,
  Workflow,
} from "lucide-react";

import { getPublicProjectEvidence } from "@/lib/projects/project-utils";

import { isPublicProjectVerification, isValidProjectImage } from "@/lib/projects/project-security";

import type {
  ProfessionalProject,
  ProjectImplementationStatus,
  ProjectVerification,
} from "@/types/project";

import styles from "./ProjectEngineeringDetails.module.css";

interface ProjectEngineeringDetailsProps {
  readonly project: ProfessionalProject;
}

const implementationLabels: Record<ProjectImplementationStatus, string> = {
  implemented: "Implemented",
  "in-progress": "In progress",
  planned: "Planned",
  proposed: "Proposed",
};

const verificationLabels: Record<ProjectVerification, string> = {
  verified: "Verified evidence",
  "self-reported": "Self-reported",
  "pending-review": "Pending review",
};

interface RecordMetadataProps {
  readonly status?: ProjectImplementationStatus;
  readonly verification: ProjectVerification;
}

function RecordMetadata({ status, verification }: RecordMetadataProps) {
  return (
    <div className={styles.metadata}>
      {status && (
        <span className={styles.status} data-implementation-status={status}>
          {implementationLabels[status]}
        </span>
      )}

      <span className={styles.verification}>{verificationLabels[verification]}</span>
    </div>
  );
}

export function ProjectEngineeringDetails({ project }: ProjectEngineeringDetailsProps) {
  const architecture = project.architecture;

  const evidence = getPublicProjectEvidence(project);

  const evidenceById = new Map(evidence.map((item) => [item.id, item]));

  const components = (architecture?.components ?? []).filter((component) =>
    isPublicProjectVerification(component.verification),
  );

  const componentById = new Map(components.map((component) => [component.id, component]));

  const connections = (architecture?.connections ?? []).filter(
    (connection) =>
      componentById.has(connection.sourceId) && componentById.has(connection.targetId),
  );

  const diagrams = (architecture?.diagrams ?? [])
    .filter(
      (diagram) =>
        diagram.visible &&
        isPublicProjectVerification(diagram.verification) &&
        isValidProjectImage(diagram),
    )
    .sort((first, second) => first.displayOrder - second.displayOrder);

  const decisions = project.engineeringDecisions.filter((decision) =>
    isPublicProjectVerification(decision.verification),
  );

  const hasArchitecture = Boolean(
    architecture &&
    (architecture.summary.trim() ||
      components.length > 0 ||
      connections.length > 0 ||
      diagrams.length > 0),
  );

  if (!hasArchitecture && decisions.length === 0 && evidence.length === 0) {
    return null;
  }

  function renderEvidenceReferences(evidenceIds: readonly string[]) {
    const references = [...new Set(evidenceIds)]
      .map((id) => evidenceById.get(id))
      .filter((item) => item !== undefined);

    if (references.length === 0) {
      return null;
    }

    return (
      <div className={styles.references}>
        <h4>Supporting evidence</h4>

        <ul>
          {references.map((reference) => (
            <li key={reference.id}>
              <a href={`#project-evidence-${reference.id}`}>{reference.title}</a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={styles.engineeringDetails} data-project-engineering-details>
      <nav className={styles.navigation} aria-label="Engineering detail sections">
        {hasArchitecture && (
          <a href="#project-architecture">
            <Network size={18} aria-hidden="true" />
            System architecture
          </a>
        )}

        {decisions.length > 0 && (
          <a href="#project-engineering-decisions">
            <Workflow size={18} aria-hidden="true" />
            Engineering decisions
          </a>
        )}

        {evidence.length > 0 && (
          <a href="#project-implementation-evidence">
            <FileCheck2 size={18} aria-hidden="true" />
            Implementation evidence
          </a>
        )}
      </nav>

      {hasArchitecture && architecture && (
        <section
          id="project-architecture"
          className={styles.section}
          aria-labelledby="project-architecture-title"
          data-project-architecture
        >
          <div className={styles.sectionHeading}>
            <Network size={26} aria-hidden="true" />

            <div>
              <p className={styles.eyebrow}>System design</p>

              <h2 id="project-architecture-title">System architecture</h2>
            </div>
          </div>

          {architecture.summary.trim() && (
            <p className={styles.description}>{architecture.summary}</p>
          )}

          {components.length > 0 && (
            <div className={styles.subsection}>
              <h3>Architecture components</h3>

              <div className={styles.componentGrid} data-balanced-grid="three">
                {components.map((component) => (
                  <article
                    key={component.id}
                    className={styles.componentCard}
                    data-architecture-component={component.id}
                  >
                    <Layers3 size={24} aria-hidden="true" />

                    <RecordMetadata
                      status={component.status}
                      verification={component.verification}
                    />

                    <h4>{component.name}</h4>

                    <p>{component.responsibility}</p>

                    {component.technologies.length > 0 && (
                      <ul className={styles.technologyList} aria-label="Component technologies">
                        {component.technologies.map((technology) => (
                          <li key={technology}>{technology}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {connections.length > 0 && (
            <div className={styles.subsection}>
              <h3>Component connections</h3>

              <p className={styles.description}>
                Recorded relationships between architecture components. Communication protocols are
                shown only where documented.
              </p>

              <ul className={styles.connectionList}>
                {connections.map((connection) => {
                  const source = componentById.get(connection.sourceId);

                  const target = componentById.get(connection.targetId);

                  if (!source || !target) {
                    return null;
                  }

                  return (
                    <li
                      key={connection.id}
                      className={styles.connection}
                      data-architecture-connection={connection.id}
                    >
                      <div className={styles.connectionFlow}>
                        <span className={styles.node}>{source.name}</span>

                        <span className={styles.connector}>
                          {connection.bidirectional ? (
                            <ArrowDownUp size={22} aria-hidden="true" />
                          ) : (
                            <ArrowRight size={22} aria-hidden="true" />
                          )}

                          <span className={styles.visuallyHidden}>
                            {connection.bidirectional
                              ? "Bidirectional connection with"
                              : "Connects to"}
                          </span>
                        </span>

                        <span className={styles.node}>{target.name}</span>
                      </div>

                      {connection.label && <p>{connection.label}</p>}

                      <p className={styles.protocol}>
                        {connection.protocol
                          ? `Protocol: ${connection.protocol}`
                          : "Protocol not documented"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {diagrams.length > 0 && (
            <div className={styles.subsection}>
              <h3>Architecture diagrams</h3>

              <div className={styles.diagramGrid}>
                {diagrams.map((diagram) => (
                  <figure
                    key={diagram.id}
                    className={styles.diagram}
                    data-architecture-diagram={diagram.id}
                  >
                    <Image
                      src={diagram.src}
                      alt={diagram.alt}
                      width={diagram.width}
                      height={diagram.height}
                      sizes="(max-width: 800px) 100vw, 50vw"
                      className={styles.diagramImage}
                    />

                    <figcaption>
                      <RecordMetadata status={diagram.status} verification={diagram.verification} />

                      {diagram.caption && <p>{diagram.caption}</p>}

                      {diagram.description && <p>{diagram.description}</p>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {decisions.length > 0 && (
        <section
          id="project-engineering-decisions"
          className={styles.section}
          aria-labelledby="project-decisions-title"
          data-project-engineering-decisions
        >
          <div className={styles.sectionHeading}>
            <Workflow size={26} aria-hidden="true" />

            <div>
              <p className={styles.eyebrow}>Technical reasoning</p>

              <h2 id="project-decisions-title">Engineering decisions</h2>
            </div>
          </div>

          <div className={styles.decisionGrid} data-balanced-grid="project">
            {decisions.map((decision) => (
              <article
                key={decision.id}
                className={styles.decisionCard}
                data-engineering-decision={decision.id}
              >
                <RecordMetadata status={decision.status} verification={decision.verification} />

                <h3>{decision.title}</h3>

                <dl className={styles.decisionDetails}>
                  <div>
                    <dt>Context</dt>
                    <dd>{decision.context}</dd>
                  </div>

                  <div>
                    <dt>Engineering decision</dt>
                    <dd>{decision.decision}</dd>
                  </div>

                  <div>
                    <dt>Rationale</dt>
                    <dd>{decision.rationale}</dd>
                  </div>
                </dl>

                {decision.tradeOffs.length > 0 && (
                  <div className={styles.tradeOffs}>
                    <h4>Trade-offs</h4>

                    <ul>
                      {decision.tradeOffs.map((tradeOff, index) => (
                        <li key={`${decision.id}-${index}`}>{tradeOff}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {renderEvidenceReferences(decision.evidenceIds)}
              </article>
            ))}
          </div>
        </section>
      )}

      {evidence.length > 0 && (
        <section
          id="project-implementation-evidence"
          className={styles.section}
          aria-labelledby="project-evidence-title"
          data-project-implementation-evidence
        >
          <div className={styles.sectionHeading}>
            <FileCheck2 size={26} aria-hidden="true" />

            <div>
              <p className={styles.eyebrow}>Supporting documentation</p>

              <h2 id="project-evidence-title">Implementation evidence</h2>
            </div>
          </div>

          <p className={styles.description}>
            Evidence records retain their original verification classification. A repository
            reference or self-reported description does not constitute independent verification of
            every project claim.
          </p>

          <div className={styles.evidenceGrid} data-balanced-grid="project">
            {evidence.map((item) => (
              <article
                key={item.id}
                id={`project-evidence-${item.id}`}
                className={styles.evidenceCard}
                data-project-evidence={item.id}
              >
                <BookOpen size={24} aria-hidden="true" />

                <RecordMetadata verification={item.verification} />

                <span className={styles.evidenceType}>{item.type.replace(/-/gu, " ")}</span>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.externalLink}
                  >
                    View evidence source
                    <span className={styles.visuallyHidden}>
                      {" "}
                      for {item.title}
                      {" (opens in a new tab)"}
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
