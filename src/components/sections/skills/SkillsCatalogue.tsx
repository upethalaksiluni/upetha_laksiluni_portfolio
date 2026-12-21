"use client";

import { useRef, useState } from "react";

import { Boxes, Code2, Layers, SearchX } from "lucide-react";

import {
  SKILL_DOMAINS,
  SKILL_CATEGORY_PRIORITY,
  SKILLS_CATALOGUE_CONFIG,
  getSkillDomainCategories,
} from "@/config/skills-domains.config";

import type { SkillDomainId } from "@/config/skills-domains.config";

import {
  getPublicSkills,
  groupSkillsByCategory,
  matchesSkillSearch,
  normalizeSkillSearch,
} from "@/lib/skills/skill-utils";

import type { ProfessionalSkill, SkillCategoryGroup, SkillCategoryId } from "@/types/skill";

import { SkillsCatalogueToolbar } from "./SkillsCatalogueToolbar";
import { SkillsCategoryCard } from "./SkillsCategoryCard";
import { SkillsCategoryDetail } from "./SkillsCategoryDetail";
import { SkillsPagination } from "./SkillsPagination";

import styles from "./SkillsCatalogue.module.css";

interface SkillsCatalogueProps {
  readonly skills: readonly ProfessionalSkill[];
}

function getPriority(id: SkillCategoryId): number {
  const index = SKILL_CATEGORY_PRIORITY.findIndex((category) => category === id);

  return index === -1 ? 100 : index;
}

function orderGroups(groups: readonly SkillCategoryGroup[]): SkillCategoryGroup[] {
  return [...groups].sort(
    (first, second) =>
      getPriority(first.category.id) - getPriority(second.category.id) ||
      first.category.displayOrder - second.category.displayOrder,
  );
}

export function SkillsCatalogue({ skills }: SkillsCatalogueProps) {
  const [query, setQuery] = useState("");

  const [domain, setDomain] = useState<SkillDomainId | "all">("all");

  const [page, setPage] = useState(1);

  const [view, setView] = useState<"grid" | "list">("grid");

  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const publicSkills = getPublicSkills(skills);

  const allGroups = orderGroups(groupSkillsByCategory(publicSkills));

  const domainCounts = Object.fromEntries(
    SKILL_DOMAINS.map((item) => [
      item.id,
      allGroups.filter((group) =>
        item.categories.some((category) => category === group.category.id),
      ).length,
    ]),
  ) as Record<SkillDomainId, number>;

  const domainCategories = getSkillDomainCategories(domain);

  const normalizedQuery = normalizeSkillSearch(query);

  const filteredGroups = allGroups
    .filter((group) => !domainCategories || domainCategories.includes(group.category.id))
    .map((group) => {
      if (!normalizedQuery) {
        return group;
      }

      const categoryText = normalizeSkillSearch(
        [group.category.name, group.category.shortName, group.category.description].join(" "),
      );

      const categoryMatches = normalizedQuery
        .split(" ")
        .every((term) => categoryText.includes(term));

      if (categoryMatches) {
        return group;
      }

      const matchingSkills = group.skills.filter((skill) => matchesSkillSearch(skill, query));

      return {
        ...group,
        skills: matchingSkills,
        count: matchingSkills.length,
      };
    })
    .filter((group) => group.count > 0);

  const pageSize = SKILLS_CATALOGUE_CONFIG.pageSize;

  const pageCount = Math.max(1, Math.ceil(filteredGroups.length / pageSize));

  const currentPage = Math.min(page, pageCount);

  const offset = (currentPage - 1) * pageSize;

  const visibleGroups = filteredGroups.slice(offset, offset + pageSize);

  const activeGroup = filteredGroups.find((group) => group.category.id === selectedCategory);

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
    setSelectedCategory(null);
  }

  function handleDomainChange(value: SkillDomainId | "all") {
    setDomain(value);
    setPage(1);
    setSelectedCategory(null);
  }

  function resetFilters() {
    setQuery("");
    setDomain("all");
    setPage(1);
    setSelectedCategory(null);
  }

  function handleBack() {
    setSelectedCategory(null);

    headingRef.current?.focus();
  }

  return (
    <section
      id="skills-catalogue"
      className={styles.catalogue}
      aria-labelledby="skills-catalogue-title"
      data-skills-catalogue
    >
      <div className={styles.catalogueHeader}>
        <div className={styles.headerContent}>
          <p className={styles.breadcrumb}>Skills / Categories</p>

          <div className={styles.titleRow}>
            <Layers size={36} strokeWidth={1.7} aria-hidden="true" />

            <h2 id="skills-catalogue-title" ref={headingRef} tabIndex={-1}>
              Explore by <span>Category</span>
            </h2>
          </div>

          <p className={styles.headerDescription}>
            Explore a structured collection of my skills across {allGroups.length} categories,
            organised by key areas of software engineering and professional knowledge.
          </p>
        </div>

        <div className={styles.summaryMetrics} role="group" aria-label="Catalogue statistics">
          <div className={styles.summaryMetric}>
            <Boxes size={26} aria-hidden="true" />

            <div>
              <strong>{allGroups.length}</strong>
              <span>Categories</span>
            </div>
          </div>

          <div className={styles.summaryMetric}>
            <Code2 size={26} aria-hidden="true" />

            <div>
              <strong>{publicSkills.length}</strong>
              <span>Total skills</span>
            </div>
          </div>

          <div className={styles.summaryMetric}>
            <Layers size={26} aria-hidden="true" />

            <div>
              <strong>{SKILL_DOMAINS.length}</strong>
              <span>Core domains</span>
            </div>
          </div>
        </div>
      </div>

      <SkillsCatalogueToolbar
        query={query}
        domain={domain}
        totalCategories={allGroups.length}
        domainCounts={domainCounts}
        onQueryChange={handleQueryChange}
        onDomainChange={handleDomainChange}
      />

      {activeGroup ? (
        <SkillsCategoryDetail
          key={activeGroup.category.id}
          group={activeGroup}
          onBack={handleBack}
        />
      ) : (
        <>
          {visibleGroups.length > 0 ? (
            <div
              className={styles.categoryGrid}
              data-view={view}
              data-category-grid
              data-balanced-grid={view === "grid" ? "four" : undefined}
            >
              {visibleGroups.map((group, index) => (
                <SkillsCategoryCard
                  key={group.category.id}
                  group={group}
                  index={offset + index}
                  view={view}
                  onSelect={setSelectedCategory}
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <SearchX size={38} aria-hidden="true" />

              <h3>No matching categories</h3>

              <p>Try another technology, category name or engineering domain.</p>

              <button type="button" className="button-secondary" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          )}

          <SkillsPagination
            page={currentPage}
            pageCount={pageCount}
            pageSize={pageSize}
            total={filteredGroups.length}
            view={view}
            onPageChange={setPage}
            onViewChange={setView}
          />
        </>
      )}
    </section>
  );
}
