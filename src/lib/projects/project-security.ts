import { PROJECTS_CONFIG } from "@/config/projects.config";

import type {
  ProjectGalleryImage,
  ProjectImage,
  ProjectRepository,
  ProjectResourceLink,
  ProjectVerification,
} from "@/types/project";

const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/u;

const GITHUB_REPOSITORY_PATH = /^\/[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+\/?$/u;

const LOCAL_ASSET_SEGMENT = /^[a-zA-Z0-9._-]+$/u;

export function isPublicProjectVerification(verification: ProjectVerification): boolean {
  return verification === "verified" || verification === "self-reported";
}

export function isSafeProjectExternalUrl(value: string): boolean {
  if (!value || value !== value.trim() || CONTROL_CHARACTERS.test(value) || value.includes("\\")) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port
    );
  } catch {
    return false;
  }
}

export function isSafeProjectRepositoryUrl(value: string): boolean {
  if (!isSafeProjectExternalUrl(value)) {
    return false;
  }

  try {
    const url = new URL(value);

    const allowedHost = PROJECTS_CONFIG.repositoryHosts.some(
      (hostname) => hostname === url.hostname,
    );

    if (!allowedHost || url.search || url.hash || !GITHUB_REPOSITORY_PATH.test(url.pathname)) {
      return false;
    }

    const segments = url.pathname.split("/").filter(Boolean);

    const repositoryName = segments[1]?.replace(/\.git$/u, "");

    return Boolean(repositoryName) && repositoryName !== "." && repositoryName !== "..";
  } catch {
    return false;
  }
}

export function normalizeProjectRepositoryUrl(value: string): string | undefined {
  if (!isSafeProjectRepositoryUrl(value)) {
    return undefined;
  }

  const url = new URL(value);

  const pathname = url.pathname.replace(/\/$/u, "").replace(/\.git$/u, "");

  return `${url.origin}${pathname}`;
}

export function isSafeProjectImagePath(value: string): boolean {
  if (
    !value ||
    value !== value.trim() ||
    CONTROL_CHARACTERS.test(value) ||
    value.includes("\\") ||
    value.includes("%") ||
    value.includes("?") ||
    value.includes("#") ||
    !value.startsWith(PROJECTS_CONFIG.gallery.assetRoot)
  ) {
    return false;
  }

  const relativePath = value.slice(PROJECTS_CONFIG.gallery.assetRoot.length);

  const segments = relativePath.split("/");

  if (
    segments.some(
      (segment) =>
        !segment || segment === "." || segment === ".." || !LOCAL_ASSET_SEGMENT.test(segment),
    )
  ) {
    return false;
  }

  const lowerPath = relativePath.toLowerCase();

  return PROJECTS_CONFIG.gallery.supportedExtensions.some((extension) =>
    lowerPath.endsWith(extension),
  );
}

export function isValidProjectImage(image: ProjectImage): boolean {
  return (
    Boolean(image.id.trim()) &&
    Boolean(image.alt.trim()) &&
    isSafeProjectImagePath(image.src) &&
    Number.isSafeInteger(image.width) &&
    Number.isSafeInteger(image.height) &&
    image.width > 0 &&
    image.height > 0
  );
}

export function isPublicProjectGalleryImage(image: ProjectGalleryImage): boolean {
  return (
    image.visible && isPublicProjectVerification(image.verification) && isValidProjectImage(image)
  );
}

export function isPublicProjectRepository(repository: ProjectRepository): boolean {
  return (
    repository.visible &&
    isPublicProjectVerification(repository.verification) &&
    Boolean(repository.name.trim()) &&
    isSafeProjectRepositoryUrl(repository.href)
  );
}

export function isPublicProjectResource(resource: ProjectResourceLink): boolean {
  return (
    resource.visible &&
    isPublicProjectVerification(resource.verification) &&
    Boolean(resource.label.trim()) &&
    isSafeProjectExternalUrl(resource.href)
  );
}
