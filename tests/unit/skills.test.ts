import { describe, expect, it } from "vitest";

import { SKILL_CATEGORIES, SKILL_CLASSIFICATIONS, SKILL_ROLES } from "@/config/skills.config";

import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { PLANNED_SKILLS } from "@/content/skills-roadmap";

import { createSkill, createSkillCatalogue, createSkillSlug } from "@/lib/skills/create-skill";

import {
  filterSkills,
  findPublicSkillBySlug,
  getFeaturedSkills,
  getPublicSkillEvidence,
  getPublicSkills,
  getRelatedSkills,
  getSkillCatalogueStatistics,
  groupSkillsByCategory,
  matchesSkillSearch,
  sortSkills,
} from "@/lib/skills/skill-utils";

import type { ProfessionalSkill } from "@/types/skill";

const ALL_SKILLS = [...PROFESSIONAL_SKILLS, ...PLANNED_SKILLS];

// Strict TypeScript-safe test fixtures.

function requireFirstSkill(
  skills: readonly ProfessionalSkill[],
  catalogueName: string,
): ProfessionalSkill {
  const skill = skills[0];

  if (skill === undefined) {
    throw new Error(`Test fixture unavailable: ${catalogueName} is empty.`);
  }

  return skill;
}

function getProfessionalSkillFixture(): ProfessionalSkill {
  return requireFirstSkill(PROFESSIONAL_SKILLS, "Professional skills catalogue");
}

function getPlannedSkillFixture(): ProfessionalSkill {
  return requireFirstSkill(PLANNED_SKILLS, "Planned skills catalogue");
}

// Configuration validation.

describe("Skills configuration", () => {
  it("defines 32 unique categories", () => {
    expect(SKILL_CATEGORIES).toHaveLength(32);

    expect(new Set(SKILL_CATEGORIES.map((item) => item.id)).size).toBe(32);
  });

  it("defines 16 unique industry roles", () => {
    expect(SKILL_ROLES).toHaveLength(16);

    expect(new Set(SKILL_ROLES.map((item) => item.id)).size).toBe(16);
  });

  it("defines four experience classifications", () => {
    expect(SKILL_CLASSIFICATIONS).toHaveLength(4);
  });

  it("uses valid category references in every role", () => {
    const categories = new Set<string>(SKILL_CATEGORIES.map((item) => item.id));

    for (const role of SKILL_ROLES) {
      for (const category of role.categories) {
        expect(categories.has(category)).toBe(true);
      }
    }
  });
});

// Record construction validation.

describe("Skill record construction", () => {
  it("normalizes skill identifiers", () => {
    expect(createSkillSlug("Spring Boot")).toBe("spring-boot");

    expect(createSkillSlug("C++")).toBe("c-plus-plus");

    expect(createSkillSlug("C#")).toBe("c-sharp");
  });

  it("rejects empty identifiers", () => {
    expect(() =>
      createSkill({
        id: "",
        name: "Example",
        category: "programming",
        classification: "project",
      }),
    ).toThrow();
  });

  it("rejects duplicate identifiers", () => {
    const input = {
      id: "example",
      name: "Example",
      category: "programming",
      classification: "project",
    } as const;

    expect(() => createSkillCatalogue([input, input])).toThrow("Duplicate skill identifier");
  });

  it("assigns developing status appropriately", () => {
    const skill = createSkill({
      id: "example",
      name: "Example",
      category: "programming",
      classification: "developing",
    });

    expect(skill.status).toBe("developing");
  });

  it("prevents planned records from becoming visible", () => {
    const skill = createSkill({
      id: "example",
      name: "Example",
      category: "programming",
      classification: "developing",
      status: "planned",
      visible: true,
      featured: true,
    });

    expect(skill.visible).toBe(false);
    expect(skill.featured).toBe(false);
  });
});

// Professional catalogue validation.

describe("Professional skills catalogue", () => {
  it("contains unique skill identifiers", () => {
    expect(new Set(ALL_SKILLS.map((skill) => skill.id)).size).toBe(ALL_SKILLS.length);
  });

  it("contains unique skill slugs", () => {
    expect(new Set(ALL_SKILLS.map((skill) => skill.slug)).size).toBe(ALL_SKILLS.length);
  });

  it("covers all configured categories", () => {
    const categories = new Set(PROFESSIONAL_SKILLS.map((skill) => skill.category));

    expect(categories.size).toBe(32);
  });

  it("uses valid role references", () => {
    const roles = new Set<string>(SKILL_ROLES.map((role) => role.id));

    for (const skill of PROFESSIONAL_SKILLS) {
      for (const role of skill.roles) {
        expect(roles.has(role)).toBe(true);
      }
    }
  });

  it("provides a description for every professional record", () => {
    expect(PROFESSIONAL_SKILLS.every((skill) => skill.description.trim().length > 0)).toBe(true);
  });

  it("provides evidence metadata for every professional record", () => {
    expect(PROFESSIONAL_SKILLS.every((skill) => skill.evidence.length > 0)).toBe(true);
  });

  it("does not mark self-reported evidence as verified", () => {
    for (const skill of PROFESSIONAL_SKILLS) {
      for (const evidence of skill.evidence) {
        expect(evidence.verification).toBe("self-reported");
      }
    }
  });

  it("includes English and Sinhala language records", () => {
    const languages = filterSkills(PROFESSIONAL_SKILLS, {
      category: "languages",
    });

    expect(languages.map((skill) => skill.id).sort()).toEqual(["english", "sinhala"]);
  });
});

// Learning roadmap isolation.

describe("Learning roadmap isolation", () => {
  it("keeps every roadmap record planned", () => {
    expect(PLANNED_SKILLS.every((skill) => skill.status === "planned")).toBe(true);
  });

  it("keeps roadmap records hidden", () => {
    expect(PLANNED_SKILLS.every((skill) => !skill.visible)).toBe(true);
  });

  it("excludes planned skills from public results", () => {
    expect(getPublicSkills(ALL_SKILLS)).toEqual(getPublicSkills(PROFESSIONAL_SKILLS));
  });

  it("excludes planned records from statistics", () => {
    expect(getSkillCatalogueStatistics(ALL_SKILLS)).toEqual(
      getSkillCatalogueStatistics(PROFESSIONAL_SKILLS),
    );
  });

  it("prevents direct public lookup of planned records", () => {
    const plannedSkill = getPlannedSkillFixture();

    expect(findPublicSkillBySlug(ALL_SKILLS, plannedSkill.slug)).toBeUndefined();
  });
});

// Search and filtering validation.

describe("Skills search and filtering", () => {
  it("supports case-insensitive search", () => {
    const results = filterSkills(ALL_SKILLS, {
      query: "SPRING BOOT",
    });

    expect(results.some((skill) => skill.id === "spring-boot")).toBe(true);
  });

  it("supports aliases", () => {
    const results = filterSkills(ALL_SKILLS, {
      query: "ReactJS",
    });

    expect(results.some((skill) => skill.id === "react")).toBe(true);
  });

  it("handles empty search queries", () => {
    const skill = getProfessionalSkillFixture();

    expect(matchesSkillSearch(skill, "   ")).toBe(true);
  });

  it("returns no results for unknown queries", () => {
    expect(
      filterSkills(ALL_SKILLS, {
        query: "unmatched-technology-xyz-999",
      }),
    ).toEqual([]);
  });

  it("filters by category", () => {
    const results = filterSkills(ALL_SKILLS, {
      category: "backend",
    });

    expect(results.length).toBeGreaterThan(0);

    expect(results.every((skill) => skill.category === "backend")).toBe(true);
  });

  it("filters by industry role", () => {
    const results = filterSkills(ALL_SKILLS, {
      role: "backend-engineer",
    });

    expect(results.length).toBeGreaterThan(0);

    expect(results.every((skill) => skill.roles.includes("backend-engineer"))).toBe(true);
  });

  it("filters by experience classification", () => {
    const results = filterSkills(ALL_SKILLS, {
      classification: "academic-research",
    });

    expect(results.length).toBeGreaterThan(0);

    expect(results.every((skill) => skill.classification === "academic-research")).toBe(true);
  });

  it("combines multiple filters", () => {
    const results = filterSkills(ALL_SKILLS, {
      query: "Spring Boot",
      category: "backend",
      role: "backend-engineer",
      classification: "project",
    });

    expect(results.map((skill) => skill.id)).toContain("spring-boot");
  });

  it("returns only featured skills when requested", () => {
    const results = filterSkills(ALL_SKILLS, {
      featuredOnly: true,
    });

    expect(results.length).toBeGreaterThan(0);

    expect(results.every((skill) => skill.featured)).toBe(true);
  });
});

// Grouping and statistical validation.

describe("Skills grouping and statistics", () => {
  it("groups public records into 32 categories", () => {
    expect(groupSkillsByCategory(ALL_SKILLS)).toHaveLength(32);
  });

  it("preserves every public record during grouping", () => {
    const total = groupSkillsByCategory(ALL_SKILLS).reduce(
      (count, group) => count + group.count,
      0,
    );

    expect(total).toBe(PROFESSIONAL_SKILLS.length);
  });

  it("calculates classification totals correctly", () => {
    const statistics = getSkillCatalogueStatistics(ALL_SKILLS);

    const total = Object.values(statistics.classificationCounts).reduce(
      (sum, count) => sum + count,
      0,
    );

    expect(total).toBe(statistics.totalSkills);
  });

  it("reports zero public planned skills", () => {
    expect(getSkillCatalogueStatistics(ALL_SKILLS).statusCounts.planned).toBe(0);
  });

  it("sorts without mutating the source array", () => {
    const originalIds = PROFESSIONAL_SKILLS.map((skill) => skill.id);

    sortSkills(PROFESSIONAL_SKILLS, "alphabetical");

    expect(PROFESSIONAL_SKILLS.map((skill) => skill.id)).toEqual(originalIds);
  });

  it("respects featured skill limits", () => {
    expect(getFeaturedSkills(ALL_SKILLS, 3)).toHaveLength(3);
  });

  it("handles a negative featured skill limit", () => {
    expect(getFeaturedSkills(ALL_SKILLS, -1)).toEqual([]);
  });
});

// Evidence and related record validation.

describe("Skill evidence and related records", () => {
  it("supports public skill lookup", () => {
    expect(findPublicSkillBySlug(ALL_SKILLS, "java")?.name).toBe("Java");
  });

  it("returns public evidence for visible records", () => {
    const skill = getProfessionalSkillFixture();

    expect(getPublicSkillEvidence(skill).length).toBeGreaterThan(0);
  });

  it("returns no evidence for planned records", () => {
    const plannedSkill = getPlannedSkillFixture();

    expect(getPublicSkillEvidence(plannedSkill)).toEqual([]);
  });

  it("excludes the selected skill from related records", () => {
    const skill = getProfessionalSkillFixture();

    const related = getRelatedSkills(ALL_SKILLS, skill);

    expect(related.some((record) => record.id === skill.id)).toBe(false);
  });

  it("excludes planned skills from related records", () => {
    const skill = getProfessionalSkillFixture();

    const related = getRelatedSkills(ALL_SKILLS, skill);

    expect(related.every((record) => record.status !== "planned")).toBe(true);
  });

  it("prints the actual catalogue inventory", () => {
    const statistics = getSkillCatalogueStatistics(ALL_SKILLS);

    console.log(
      "SKILLS_CATALOGUE_RESULT",
      JSON.stringify({
        publicSkills: statistics.totalSkills,
        plannedSkills: PLANNED_SKILLS.length,
        categories: statistics.totalCategories,
        roles: statistics.totalRoles,
        featuredSkills: statistics.featuredSkills,
        classifications: statistics.classificationCounts,
        statuses: statistics.statusCounts,
      }),
    );

    expect(statistics.totalSkills).toBeGreaterThan(0);
  });
});

// Catalogue additions only; the original featured presentation is unchanged.
describe("Missing skills catalogue reconciliation", () => {
  it("adds the twelve missing public records without changing the featured inventory", () => {
    const expected = [
      "database-management",
      "gitlab",
      "cloud-security",
      "cloud-native-architecture",
      "technology-management",
      "team-leadership",
      "sqlite",
      "aspnet-mvc",
      "aws-lambda",
      "large-language-models",
      "java-swing",
      "laravel",
    ];

    expect(PROFESSIONAL_SKILLS).toHaveLength(211);
    expect(PROFESSIONAL_SKILLS.slice(199).map((skill) => skill.id)).toEqual(expected);
    expect(PROFESSIONAL_SKILLS.filter((skill) => skill.featured)).toHaveLength(18);
    for (const id of expected) {
      const skill = PROFESSIONAL_SKILLS.find((record) => record.id === id);
      expect(skill?.visible, id).toBe(true);
      expect(skill?.featured, id).toBe(false);
    }
    expect(filterSkills(ALL_SKILLS, { query: "LLM" }).map((skill) => skill.id)).toContain(
      "large-language-models",
    );
  });

  it("retains other planned skills without duplicate promoted records", () => {
    expect(PLANNED_SKILLS).toHaveLength(251);
    expect(new Set(ALL_SKILLS.map((skill) => skill.name.toLowerCase())).size).toBe(
      ALL_SKILLS.length,
    );
    expect(PLANNED_SKILLS.some((skill) => skill.name === "AWS Lambda")).toBe(false);
    expect(PLANNED_SKILLS.some((skill) => skill.name === "Large Language Models")).toBe(false);
  });
});
