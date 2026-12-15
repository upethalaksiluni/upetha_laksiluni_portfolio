import { ChevronDown } from "lucide-react";

import { getPublicSkillEvidence } from "@/lib/skills/skill-utils";

import type { ProfessionalSkill, SkillClassification } from "@/types/skill";

import { SkillTechnologyIcon } from "./SkillTechnologyIcon";

import styles from "./SkillCard.module.css";

const CLASSIFICATION_LABELS: Record<SkillClassification, string> = {
  professional: "Professional Experience",
  project: "Project Experience",
  "academic-research": "Academic & Research Knowledge",
  developing: "Currently Developing",
};

interface SkillCardProps {
  readonly skill: ProfessionalSkill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const evidence = getPublicSkillEvidence(skill);

  return (
    <details
      className={styles.card}
      data-skill-card={skill.id}
      data-skill-classification={skill.classification}
    >
      <summary className={styles.summary}>
        <span className={styles.icon} aria-hidden="true">
          <SkillTechnologyIcon skill={skill} />
        </span>

        <span className={styles.identity}>
          <span className={styles.name}>{skill.name}</span>

          <span className={styles.classification}>
            {CLASSIFICATION_LABELS[skill.classification]}
          </span>
        </span>

        <ChevronDown className={styles.chevron} size={17} aria-hidden="true" focusable="false" />
      </summary>

      <div className={styles.body}>
        <p className={styles.description}>{skill.description}</p>

        {skill.aliases.length > 0 && (
          <div className={styles.detailGroup}>
            <span className={styles.detailLabel}>Also known as</span>

            <ul className={styles.tags}>
              {skill.aliases.map((alias) => (
                <li key={alias}>{alias}</li>
              ))}
            </ul>
          </div>
        )}

        {evidence.length > 0 && (
          <div className={styles.evidence}>
            <span className={styles.detailLabel}>Supporting information</span>

            {evidence.map((record) => (
              <div key={record.id} className={styles.evidenceRecord}>
                <strong>{record.title}</strong>

                <p>{record.description}</p>

                {record.verification === "self-reported" && (
                  <span className={styles.verification}>Self-reported profile information</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
