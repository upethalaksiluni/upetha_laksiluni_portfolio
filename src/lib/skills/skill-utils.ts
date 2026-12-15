import {
  DEFAULT_SKILL_FILTERS,
  SKILL_CATEGORIES,
  SKILL_CLASSIFICATIONS,
  SKILL_ROLES,
  SKILLS_CONFIG,
} from "@/config/skills.config";

import type {
  ProfessionalSkill,
  SkillCatalogueStatistics,
  SkillCategoryGroup,
  SkillCategoryId,
  SkillClassification,
  SkillEvidence,
  SkillFilters,
  SkillRoleId,
  SkillSortOrder,
  SkillStatus,
} from "@/types/skill";

export function normalizeSkillSearch(value: string): string {
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " ");
}

export function getSkillCategory(id: SkillCategoryId) {
  return SKILL_CATEGORIES.find((category) => category.id === id);
}

export function getSkillRole(id: SkillRoleId) {
  return SKILL_ROLES.find((role) => role.id === id);
}

export function getSkillClassification(id: SkillClassification) {
  return SKILL_CLASSIFICATIONS.find((classification) => classification.id === id);
}

export function isPublicSkill(skill: ProfessionalSkill): boolean {
  return skill.visible && (SKILLS_CONFIG.showPlannedSkills || skill.status !== "planned");
}

export function getPublicSkills(skills: readonly ProfessionalSkill[]): ProfessionalSkill[] {
  return skills.filter(isPublicSkill);
}

export function getPublicSkillEvidence(skill: ProfessionalSkill): SkillEvidence[] {
  if (!isPublicSkill(skill)) {
    return [];
  }

  return skill.evidence.filter(
    (evidence) => evidence.visible && evidence.verification !== "pending-review",
  );
}

export function matchesSkillSearch(skill: ProfessionalSkill, query: string): boolean {
  const normalizedQuery = normalizeSkillSearch(query.slice(0, SKILLS_CONFIG.searchMaxLength));

  if (!normalizedQuery) {
    return true;
  }

  const category = getSkillCategory(skill.category);

  const roleNames = skill.roles.map((roleId) => getSkillRole(roleId)?.name ?? "");

  const classification = getSkillClassification(skill.classification);

  const searchableText = normalizeSkillSearch(
    [
      skill.name,
      skill.slug,
      skill.description,
      category?.name ?? "",
      category?.shortName ?? "",
      classification?.label ?? "",
      ...skill.aliases,
      ...skill.subcategories,
      ...roleNames,
    ].join(" "),
  );

  return normalizedQuery.split(" ").every((term) => searchableText.includes(term));
}

function compareSkillNames(first: ProfessionalSkill, second: ProfessionalSkill): number {
  return (
    first.name.localeCompare(second.name, "en", {
      sensitivity: "base",
    }) || first.id.localeCompare(second.id, "en")
  );
}

function getCategoryOrder(categoryId: SkillCategoryId): number {
  return getSkillCategory(categoryId)?.displayOrder ?? Number.MAX_SAFE_INTEGER;
}

function getClassificationOrder(classificationId: SkillClassification): number {
  return getSkillClassification(classificationId)?.displayOrder ?? Number.MAX_SAFE_INTEGER;
}

export function sortSkills(
  skills: readonly ProfessionalSkill[],
  sort: SkillSortOrder = "featured",
): ProfessionalSkill[] {
  return [...skills].sort((first, second) => {
    switch (sort) {
      case "alphabetical":
        return compareSkillNames(first, second);

      case "category":
        return (
          getCategoryOrder(first.category) - getCategoryOrder(second.category) ||
          first.displayOrder - second.displayOrder ||
          compareSkillNames(first, second)
        );

      case "classification":
        return (
          getClassificationOrder(first.classification) -
            getClassificationOrder(second.classification) ||
          first.displayOrder - second.displayOrder ||
          compareSkillNames(first, second)
        );

      case "featured":
      default:
        return (
          Number(second.featured) - Number(first.featured) ||
          first.displayOrder - second.displayOrder ||
          compareSkillNames(first, second)
        );
    }
  });
}

export function filterSkills(
  skills: readonly ProfessionalSkill[],
  filters: Partial<SkillFilters> = {},
): ProfessionalSkill[] {
  const resolvedFilters: SkillFilters = {
    ...DEFAULT_SKILL_FILTERS,
    ...filters,
  };

  const filteredSkills = getPublicSkills(skills).filter((skill) => {
    if (resolvedFilters.category !== "all" && skill.category !== resolvedFilters.category) {
      return false;
    }

    if (resolvedFilters.role !== "all" && !skill.roles.includes(resolvedFilters.role)) {
      return false;
    }

    if (
      resolvedFilters.classification !== "all" &&
      skill.classification !== resolvedFilters.classification
    ) {
      return false;
    }

    if (resolvedFilters.featuredOnly && !skill.featured) {
      return false;
    }

    return matchesSkillSearch(skill, resolvedFilters.query);
  });

  return sortSkills(filteredSkills, resolvedFilters.sort);
}

export function groupSkillsByCategory(
  skills: readonly ProfessionalSkill[],
  sort: SkillSortOrder = "featured",
): SkillCategoryGroup[] {
  const publicSkills = getPublicSkills(skills);

  const groups = [...SKILL_CATEGORIES]
    .sort((first, second) => first.displayOrder - second.displayOrder)
    .map((category): SkillCategoryGroup => {
      const categorySkills = sortSkills(
        publicSkills.filter((skill) => skill.category === category.id),
        sort,
      );

      return {
        category,
        skills: categorySkills,
        count: categorySkills.length,
      };
    });

  return SKILLS_CONFIG.showEmptyCategories ? groups : groups.filter((group) => group.count > 0);
}

export function getFeaturedSkills(
  skills: readonly ProfessionalSkill[],
  limit: number = SKILLS_CONFIG.featuredLimit,
): ProfessionalSkill[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.floor(limit))
    : SKILLS_CONFIG.featuredLimit;

  return filterSkills(skills, {
    featuredOnly: true,
    sort: "featured",
  }).slice(0, safeLimit);
}

export function getSkillCatalogueStatistics(
  skills: readonly ProfessionalSkill[],
): SkillCatalogueStatistics {
  const publicSkills = getPublicSkills(skills);

  const classificationCounts: Record<SkillClassification, number> = {
    professional: 0,
    project: 0,
    "academic-research": 0,
    developing: 0,
  };

  const statusCounts: Record<SkillStatus, number> = {
    acquired: 0,
    developing: 0,
    planned: 0,
  };

  const categoryIds = new Set<SkillCategoryId>();
  const roleIds = new Set<SkillRoleId>();

  let featuredSkills = 0;

  for (const skill of publicSkills) {
    classificationCounts[skill.classification] += 1;
    statusCounts[skill.status] += 1;

    categoryIds.add(skill.category);

    for (const role of skill.roles) {
      roleIds.add(role);
    }

    if (skill.featured) {
      featuredSkills += 1;
    }
  }

  return {
    totalSkills: publicSkills.length,
    totalCategories: categoryIds.size,
    totalRoles: roleIds.size,
    featuredSkills,
    classificationCounts,
    statusCounts,
  };
}

export function findPublicSkillBySlug(
  skills: readonly ProfessionalSkill[],
  slug: string,
): ProfessionalSkill | undefined {
  const normalizedSlug = normalizeSkillSearch(slug);

  return getPublicSkills(skills).find(
    (skill) => normalizeSkillSearch(skill.slug) === normalizedSlug,
  );
}

export function getRelatedSkills(
  skills: readonly ProfessionalSkill[],
  currentSkill: ProfessionalSkill,
  limit = 6,
): ProfessionalSkill[] {
  if (!isPublicSkill(currentSkill)) {
    return [];
  }

  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 6;

  return getPublicSkills(skills)
    .filter((skill) => skill.id !== currentSkill.id)
    .map((skill) => {
      const sharedRoles = skill.roles.filter((role) => currentSkill.roles.includes(role)).length;

      const sameCategory = skill.category === currentSkill.category;

      return {
        skill,
        score: Number(sameCategory) * 3 + sharedRoles,
      };
    })
    .filter((record) => record.score > 0)
    .sort(
      (first, second) => second.score - first.score || compareSkillNames(first.skill, second.skill),
    )
    .slice(0, safeLimit)
    .map((record) => record.skill);
}
