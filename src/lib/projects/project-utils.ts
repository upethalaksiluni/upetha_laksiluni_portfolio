import {
  DEFAULT_PROJECT_FILTERS,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  PROJECTS_CONFIG,
} from "@/config/projects.config";

import type {
  ProfessionalProject,
  ProjectArchitecture,
  ProjectCatalogueStatistics,
  ProjectCategoryGroup,
  ProjectCategoryId,
  ProjectEvidence,
  ProjectFilters,
  ProjectGalleryImage,
  ProjectNavigation,
  ProjectRepository,
  ProjectResourceLink,
  ProjectSortOrder,
  ProjectStatus,
  ProjectTechnicalSection,
  ProjectType,
} from "@/types/project";

import {
  isPublicProjectGalleryImage,
  isPublicProjectRepository,
  isPublicProjectResource,
  isPublicProjectVerification,
  isSafeProjectExternalUrl,
  isValidProjectImage,
  normalizeProjectRepositoryUrl,
} from "./project-security";

export function normalizeProjectSearch(value: string): string {
  return value.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ");
}

export function getProjectCategory(id: ProjectCategoryId) {
  return PROJECT_CATEGORIES.find((category) => category.id === id);
}

export function getProjectStatus(id: ProjectStatus) {
  return PROJECT_STATUSES.find((status) => status.id === id);
}

export function getProjectType(id: ProjectType) {
  return PROJECT_TYPES.find((type) => type.id === id);
}

function compareProjectTitles(first: ProfessionalProject, second: ProfessionalProject): number {
  return (
    first.title.localeCompare(second.title, "en", {
      sensitivity: "base",
    }) || first.id.localeCompare(second.id)
  );
}

function compareDisplayOrder<
  T extends {
    readonly displayOrder: number;
    readonly id: string;
  },
>(first: T, second: T): number {
  return first.displayOrder - second.displayOrder || first.id.localeCompare(second.id);
}

function normalizeLimit(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function isPublicProject(project: ProfessionalProject): boolean {
  return project.published && isPublicProjectVerification(project.verification);
}

export function getPublicProjectEvidence(project: ProfessionalProject): ProjectEvidence[] {
  if (!isPublicProject(project)) {
    return [];
  }

  return project.evidence
    .filter((evidence) => evidence.visible && isPublicProjectVerification(evidence.verification))
    .map((evidence) => ({
      ...evidence,

      href: evidence.href && isSafeProjectExternalUrl(evidence.href) ? evidence.href : undefined,
    }));
}

export function getPublicProjectRepositories(project: ProfessionalProject): ProjectRepository[] {
  if (!isPublicProject(project)) {
    return [];
  }

  return project.repositories
    .filter(isPublicProjectRepository)
    .map((repository) => ({
      ...repository,

      href: normalizeProjectRepositoryUrl(repository.href) ?? repository.href,
    }))
    .sort(compareDisplayOrder);
}

export function getPublicProjectResources(project: ProfessionalProject): ProjectResourceLink[] {
  if (!isPublicProject(project)) {
    return [];
  }

  return project.resources.filter(isPublicProjectResource).sort(compareDisplayOrder);
}

export function getPublicProjectGallery(project: ProfessionalProject): ProjectGalleryImage[] {
  if (!isPublicProject(project)) {
    return [];
  }

  return project.gallery.filter(isPublicProjectGalleryImage).sort(compareDisplayOrder);
}

function filterEvidenceIds(ids: readonly string[], allowedIds: ReadonlySet<string>): string[] {
  return ids.filter((id) => allowedIds.has(id));
}

function getPublicTechnicalSections(
  sections: readonly ProjectTechnicalSection[],
  allowedEvidenceIds: ReadonlySet<string>,
): ProjectTechnicalSection[] {
  return sections
    .filter((section) => isPublicProjectVerification(section.verification))
    .map((section) => ({
      ...section,

      evidenceIds: filterEvidenceIds(section.evidenceIds, allowedEvidenceIds),
    }))
    .sort(compareDisplayOrder);
}

function getPublicArchitecture(
  architecture: ProjectArchitecture | undefined,
): ProjectArchitecture | undefined {
  if (!architecture) {
    return undefined;
  }

  const components = architecture.components.filter((component) =>
    isPublicProjectVerification(component.verification),
  );

  const componentIds = new Set(components.map((component) => component.id));

  const connections = architecture.connections.filter(
    (connection) => componentIds.has(connection.sourceId) && componentIds.has(connection.targetId),
  );

  const diagrams = architecture.diagrams
    .filter(
      (diagram) =>
        diagram.visible &&
        isPublicProjectVerification(diagram.verification) &&
        isValidProjectImage(diagram),
    )
    .sort(compareDisplayOrder);

  return {
    summary: architecture.summary,
    components,
    connections,
    diagrams,
  };
}

export function toPublicProject(project: ProfessionalProject): ProfessionalProject | undefined {
  if (!isPublicProject(project)) {
    return undefined;
  }

  const evidence = getPublicProjectEvidence(project);

  const allowedEvidenceIds = new Set(evidence.map((item) => item.id));

  return {
    id: project.id,
    slug: project.slug,

    title: project.title,
    subtitle: project.subtitle,
    summary: project.summary,
    description: project.description,

    category: project.category,

    secondaryCategories: [...project.secondaryCategories],

    status: project.status,
    type: project.type,
    period: project.period,

    personalRole: project.personalRole,

    problemStatement: project.problemStatement,

    solution: project.solution,

    technologies: project.technologies.filter((technology) =>
      isPublicProjectVerification(technology.verification),
    ),

    features: project.features
      .filter((feature) => isPublicProjectVerification(feature.verification))
      .map((feature) => ({
        ...feature,

        evidenceIds: filterEvidenceIds(feature.evidenceIds, allowedEvidenceIds),
      }))
      .sort(compareDisplayOrder),

    architecture: getPublicArchitecture(project.architecture),

    engineeringDecisions: project.engineeringDecisions
      .filter((decision) => isPublicProjectVerification(decision.verification))
      .map((decision) => ({
        ...decision,

        evidenceIds: filterEvidenceIds(decision.evidenceIds, allowedEvidenceIds),
      })),

    personalContributions: getPublicTechnicalSections(
      project.personalContributions,
      allowedEvidenceIds,
    ),

    implementationDetails: getPublicTechnicalSections(
      project.implementationDetails,
      allowedEvidenceIds,
    ),

    technicalChallenges: getPublicTechnicalSections(
      project.technicalChallenges,
      allowedEvidenceIds,
    ),

    securityConsiderations: getPublicTechnicalSections(
      project.securityConsiderations,
      allowedEvidenceIds,
    ),

    testing: getPublicTechnicalSections(project.testing, allowedEvidenceIds),

    limitations: [...project.limitations],

    futureImprovements: [...project.futureImprovements],

    learningOutcomes: [...project.learningOutcomes],

    coverImage:
      project.coverImage && isValidProjectImage(project.coverImage)
        ? project.coverImage
        : undefined,

    gallery: getPublicProjectGallery(project),

    repositories: getPublicProjectRepositories(project),

    resources: getPublicProjectResources(project),

    relatedProjectIds: [...project.relatedProjectIds],

    relatedSkillIds: [...project.relatedSkillIds],

    relatedExperienceIds: [...project.relatedExperienceIds],

    relatedResearchIds: [...project.relatedResearchIds],

    evidence,

    verification: project.verification,

    featured: project.featured,

    displayOrder: project.displayOrder,

    published: true,

    lastUpdated: project.lastUpdated,

    seo: {
      title: project.seo.title,

      description: project.seo.description,

      keywords: [...project.seo.keywords],

      socialImage:
        project.seo.socialImage && isValidProjectImage(project.seo.socialImage)
          ? project.seo.socialImage
          : undefined,

      indexable: project.seo.indexable,
    },
  };
}

export function getPublicProjects(projects: readonly ProfessionalProject[]): ProfessionalProject[] {
  const publicProjects = projects
    .map(toPublicProject)
    .filter((project): project is ProfessionalProject => project !== undefined);

  const publicIds = new Set(publicProjects.map((project) => project.id));

  return publicProjects.map((project) => ({
    ...project,

    relatedProjectIds: project.relatedProjectIds.filter(
      (id) => id !== project.id && publicIds.has(id),
    ),
  }));
}

function matchesPublicProjectSearch(project: ProfessionalProject, query: string): boolean {
  const normalizedQuery = normalizeProjectSearch(query.slice(0, PROJECTS_CONFIG.searchMaxLength));

  if (!normalizedQuery) {
    return true;
  }

  const categoryNames = [project.category, ...project.secondaryCategories].map(
    (category) => getProjectCategory(category)?.name ?? category,
  );

  const searchableText = normalizeProjectSearch(
    [
      project.title,
      project.subtitle ?? "",
      project.slug,
      project.summary,
      project.description,
      project.personalRole,

      getProjectStatus(project.status)?.label ?? "",

      getProjectType(project.type)?.label ?? "",

      ...categoryNames,

      ...project.technologies.map((technology) => technology.name),

      ...project.features.map((feature) => feature.title),

      ...project.seo.keywords,
    ].join(" "),
  );

  return normalizedQuery.split(" ").every((term) => searchableText.includes(term));
}

export function matchesProjectSearch(project: ProfessionalProject, query: string): boolean {
  const publicProject = toPublicProject(project);

  return publicProject ? matchesPublicProjectSearch(publicProject, query) : false;
}

function getProjectDate(project: ProfessionalProject): number {
  const date = project.period?.endDate ?? project.period?.startDate;

  if (!date) {
    return Number.NEGATIVE_INFINITY;
  }

  const timestamp = Date.parse(date);

  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}

export function sortProjects(
  projects: readonly ProfessionalProject[],
  sort: ProjectSortOrder = "featured",
): ProfessionalProject[] {
  return [...projects].sort((first, second) => {
    switch (sort) {
      case "alphabetical":
        return compareProjectTitles(first, second);

      case "newest": {
        const firstDate = getProjectDate(first);

        const secondDate = getProjectDate(second);

        if (firstDate !== secondDate) {
          return firstDate > secondDate ? -1 : 1;
        }

        break;
      }

      case "category": {
        const difference =
          (getProjectCategory(first.category)?.displayOrder ?? 999) -
          (getProjectCategory(second.category)?.displayOrder ?? 999);

        if (difference !== 0) {
          return difference;
        }

        break;
      }

      case "status": {
        const difference =
          (getProjectStatus(first.status)?.displayOrder ?? 999) -
          (getProjectStatus(second.status)?.displayOrder ?? 999);

        if (difference !== 0) {
          return difference;
        }

        break;
      }

      case "featured":
      default: {
        const difference = Number(second.featured) - Number(first.featured);

        if (difference !== 0) {
          return difference;
        }

        break;
      }
    }

    return first.displayOrder - second.displayOrder || compareProjectTitles(first, second);
  });
}

export function filterProjects(
  projects: readonly ProfessionalProject[],
  filters: Partial<ProjectFilters> = {},
): ProfessionalProject[] {
  const resolvedFilters: ProjectFilters = {
    ...DEFAULT_PROJECT_FILTERS,
    ...filters,
  };

  const technologyQuery = normalizeProjectSearch(resolvedFilters.technology);

  const filtered = getPublicProjects(projects).filter((project) => {
    const categoryMatches =
      resolvedFilters.category === "all" ||
      project.category === resolvedFilters.category ||
      project.secondaryCategories.includes(resolvedFilters.category);

    const statusMatches =
      resolvedFilters.status === "all" || project.status === resolvedFilters.status;

    const typeMatches = resolvedFilters.type === "all" || project.type === resolvedFilters.type;

    const technologyMatches =
      resolvedFilters.technology === "all" ||
      project.technologies.some(
        (technology) =>
          normalizeProjectSearch(technology.id) === technologyQuery ||
          normalizeProjectSearch(technology.name) === technologyQuery,
      );

    const featuredMatches = !resolvedFilters.featuredOnly || project.featured;

    return (
      categoryMatches &&
      statusMatches &&
      typeMatches &&
      technologyMatches &&
      featuredMatches &&
      matchesPublicProjectSearch(project, resolvedFilters.query)
    );
  });

  return sortProjects(filtered, resolvedFilters.sort);
}

export function getFeaturedProjects(
  projects: readonly ProfessionalProject[],
  limit = PROJECTS_CONFIG.featuredLimit,
): ProfessionalProject[] {
  return filterProjects(projects, {
    featuredOnly: true,
    sort: "featured",
  }).slice(0, normalizeLimit(limit));
}

export function findPublicProjectBySlug(
  projects: readonly ProfessionalProject[],
  slug: string,
): ProfessionalProject | undefined {
  const normalizedSlug = normalizeProjectSearch(slug);

  return getPublicProjects(projects).find((project) => project.slug === normalizedSlug);
}

export function findPublicProjectById(
  projects: readonly ProfessionalProject[],
  id: string,
): ProfessionalProject | undefined {
  return getPublicProjects(projects).find((project) => project.id === id);
}

export function groupProjectsByCategory(
  projects: readonly ProfessionalProject[],
): ProjectCategoryGroup[] {
  const publicProjects = getPublicProjects(projects);

  return PROJECT_CATEGORIES.map((category) => {
    const categoryProjects = publicProjects.filter((project) => project.category === category.id);

    return {
      category,

      projects: sortProjects(categoryProjects),

      count: categoryProjects.length,
    };
  }).filter((group) => PROJECTS_CONFIG.showEmptyCategories || group.count > 0);
}

export function getProjectTechnologies(projects: readonly ProfessionalProject[]): {
  readonly id: string;
  readonly name: string;
}[] {
  const technologies = new Map<
    string,
    {
      readonly id: string;
      readonly name: string;
    }
  >();

  for (const project of getPublicProjects(projects)) {
    for (const technology of project.technologies) {
      if (technology.status !== "implemented") {
        continue;
      }

      const key = normalizeProjectSearch(technology.id);

      if (!technologies.has(key)) {
        technologies.set(key, {
          id: technology.id,
          name: technology.name,
        });
      }
    }
  }

  return [...technologies.values()].sort(
    (first, second) =>
      first.name.localeCompare(second.name, "en", {
        sensitivity: "base",
      }) || first.id.localeCompare(second.id),
  );
}

export function getProjectCatalogueStatistics(
  projects: readonly ProfessionalProject[],
): ProjectCatalogueStatistics {
  const publicProjects = getPublicProjects(projects);

  const categories = new Set<ProjectCategoryId>();

  const repositoryUrls = new Set<string>();

  const statusCounts: Record<ProjectStatus, number> = {
    completed: 0,
    "in-development": 0,
    prototype: 0,
    "academic-project": 0,
    "conceptual-design": 0,
    archived: 0,
  };

  let featuredProjects = 0;

  for (const project of publicProjects) {
    categories.add(project.category);

    for (const category of project.secondaryCategories) {
      categories.add(category);
    }

    statusCounts[project.status] += 1;

    if (project.featured) {
      featuredProjects += 1;
    }

    for (const repository of project.repositories) {
      repositoryUrls.add(repository.href.toLowerCase());
    }
  }

  return {
    totalProjects: publicProjects.length,

    totalCategories: categories.size,

    featuredProjects,

    totalTechnologies: getProjectTechnologies(publicProjects).length,

    totalRepositories: repositoryUrls.size,

    statusCounts,
  };
}

export function getRelatedProjects(
  projects: readonly ProfessionalProject[],
  currentProjectId: string,
  limit = PROJECTS_CONFIG.relatedProjectLimit,
): ProfessionalProject[] {
  const publicProjects = getPublicProjects(projects);

  const currentProject = publicProjects.find((project) => project.id === currentProjectId);

  if (!currentProject) {
    return [];
  }

  const currentTechnologies = new Set(
    currentProject.technologies
      .filter((technology) => technology.status === "implemented")
      .map((technology) => technology.id),
  );

  const currentCategories = new Set([
    currentProject.category,
    ...currentProject.secondaryCategories,
  ]);

  const currentSkills = new Set(currentProject.relatedSkillIds);

  return publicProjects
    .filter((project) => project.id !== currentProjectId)
    .map((project) => {
      let score = 0;

      if (currentProject.relatedProjectIds.includes(project.id)) {
        score += 10;
      }

      if (project.relatedProjectIds.includes(currentProjectId)) {
        score += 5;
      }

      const categories = new Set([project.category, ...project.secondaryCategories]);

      for (const category of categories) {
        if (currentCategories.has(category)) {
          score += 3;
        }
      }

      const technologies = new Set(
        project.technologies
          .filter((technology) => technology.status === "implemented")
          .map((technology) => technology.id),
      );

      for (const technology of technologies) {
        if (currentTechnologies.has(technology)) {
          score += 2;
        }
      }

      for (const skillId of new Set(project.relatedSkillIds)) {
        if (currentSkills.has(skillId)) {
          score += 1;
        }
      }

      return {
        project,
        score,
      };
    })
    .filter((item) => item.score > 0)
    .sort(
      (first, second) =>
        second.score - first.score ||
        first.project.displayOrder - second.project.displayOrder ||
        compareProjectTitles(first.project, second.project),
    )
    .slice(0, normalizeLimit(limit))
    .map((item) => item.project);
}

export function getProjectNavigation(
  projects: readonly ProfessionalProject[],
  currentProjectId: string,
): ProjectNavigation {
  const orderedProjects = sortProjects(getPublicProjects(projects), "featured");

  const currentIndex = orderedProjects.findIndex((project) => project.id === currentProjectId);

  if (currentIndex < 0) {
    return {};
  }

  return {
    previous: currentIndex > 0 ? orderedProjects[currentIndex - 1] : undefined,

    next: currentIndex < orderedProjects.length - 1 ? orderedProjects[currentIndex + 1] : undefined,
  };
}
