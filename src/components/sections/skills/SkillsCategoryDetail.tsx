"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowLeft, ChevronDown, ChevronUp, CircleDot } from "lucide-react";

import { SKILLS_CATALOGUE_CONFIG } from "@/config/skills-domains.config";

import type { SkillCategoryGroup } from "@/types/skill";

import { CategoryIcon } from "./SkillsCategoryCard";
import { SkillCard } from "./SkillCard";

import styles from "./SkillsCatalogue.module.css";

interface SkillsCategoryDetailProps {
  readonly group: SkillCategoryGroup;
  readonly onBack: () => void;
}

export function SkillsCategoryDetail({ group, onBack }: SkillsCategoryDetailProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [showAll, setShowAll] = useState(false);

  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const { category, skills, count } = group;

  const limit = SKILLS_CATALOGUE_CONFIG.initialChipLimit;

  const displayedSkills = showAll ? skills : skills.slice(0, limit);

  const remaining = Math.max(0, skills.length - limit);

  const selectedSkill = skills.find((skill) => skill.id === selectedSkillId);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div
      className={styles.categoryDetail}
      data-accent={category.accent}
      data-category-detail={category.id}
    >
      <button type="button" className={styles.backButton} onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" />
        Back to categories
      </button>

      <div className={styles.detailHeading}>
        <span className={styles.categoryIcon}>
          <CategoryIcon category={category.id} size={34} />
        </span>

        <div className={styles.detailIdentity}>
          <h3 ref={headingRef} tabIndex={-1}>
            {category.name}
          </h3>

          <p>{category.description}</p>
        </div>

        <span className={styles.categoryCount}>
          {count} {count === 1 ? "skill" : "skills"}
        </span>
      </div>

      <p className={styles.detailInstruction}>
        Select a skill to explore its experience context and details.
      </p>

      <div className={styles.skillChips} role="group" aria-label={`${category.name} skills`}>
        {displayedSkills.map((skill) => (
          <button
            key={skill.id}
            type="button"
            className={styles.skillChip}
            data-classification={skill.classification}
            aria-pressed={selectedSkillId === skill.id}
            onClick={() =>
              setSelectedSkillId((current) => (current === skill.id ? null : skill.id))
            }
          >
            <CircleDot size={15} aria-hidden="true" />
            {skill.name}
          </button>
        ))}

        {remaining > 0 && (
          <button
            type="button"
            className={styles.skillChip}
            aria-expanded={showAll}
            onClick={() => {
              if (!showAll) {
                setShowAll(true);
                return;
              }

              if (
                selectedSkillId &&
                !skills.slice(0, limit).some((skill) => skill.id === selectedSkillId)
              ) {
                setSelectedSkillId(null);
              }

              setShowAll(false);
            }}
          >
            {showAll ? (
              <>
                Show less
                <ChevronUp size={15} aria-hidden="true" />
              </>
            ) : (
              <>
                + {remaining} more
                <ChevronDown size={15} aria-hidden="true" />
              </>
            )}
          </button>
        )}
      </div>

      {selectedSkill && (
        <div className={styles.selectedSkill} aria-label={`Details for ${selectedSkill.name}`}>
          <SkillCard skill={selectedSkill} />
        </div>
      )}
    </div>
  );
}
