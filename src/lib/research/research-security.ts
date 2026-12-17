import { RESEARCH_CONFIG } from "@/config/research.config";

const MAX_IDENTIFIER_LENGTH = 128;

const MAX_ASSET_PATH_LENGTH = 512;

const MAX_EXTERNAL_URL_LENGTH = 2048;

const WINDOWS_RESERVED_NAME_PATTERN = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u;

const UNSAFE_EXTERNAL_CHARACTER_PATTERN = /[\s\p{C}\\]/u;

const INVALID_PERCENT_ENCODING_PATTERN = /%(?![0-9a-f]{2})/iu;

const ENCODED_UNSAFE_CHARACTER_PATTERN = /%(?:0[0-9a-f]|1[0-9a-f]|7f|5c)/iu;

const EXTERNAL_AUTHORITY_PATTERN = /^[A-Za-z0-9.-]+$/u;

const DNS_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;

const DNS_TOP_LEVEL_LABEL_PATTERN = /^[a-z][a-z0-9-]*$/u;

const DISALLOWED_HOST_SUFFIXES = new Set([
  "local",
  "localhost",
  "internal",
  "lan",
  "home",
  "test",
  "invalid",
  "example",
]);

/* =========================================================
   CANONICAL IDENTIFIERS
   ========================================================= */

function isCanonicalResearchSegment(value: unknown, pattern: RegExp): value is string {
  if (typeof value !== "string") {
    return false;
  }

  if (value.length === 0 || value.length > MAX_IDENTIFIER_LENGTH || value !== value.trim()) {
    return false;
  }

  if (!pattern.test(value)) {
    return false;
  }

  return !WINDOWS_RESERVED_NAME_PATTERN.test(value);
}

export function isCanonicalResearchSlug(value: unknown): value is string {
  return isCanonicalResearchSegment(value, RESEARCH_CONFIG.security.canonicalSlugPattern);
}

export function isCanonicalResearchId(value: unknown): value is string {
  return isCanonicalResearchSlug(value);
}

function isCanonicalResearchAssetStem(value: unknown): value is string {
  return isCanonicalResearchSegment(value, RESEARCH_CONFIG.security.canonicalAssetStemPattern);
}

/* =========================================================
   LOCAL ASSET FILENAMES
   ========================================================= */

function isAllowedResearchAssetFileName(
  value: unknown,
  allowedExtensions: readonly string[],
): value is string {
  if (typeof value !== "string") {
    return false;
  }

  if (value.length === 0 || value.length > MAX_IDENTIFIER_LENGTH || value !== value.trim()) {
    return false;
  }

  const extensionIndex = value.lastIndexOf(".");

  if (extensionIndex <= 0) {
    return false;
  }

  const stem = value.slice(0, extensionIndex);

  const extension = value.slice(extensionIndex);

  if (!isCanonicalResearchAssetStem(stem)) {
    return false;
  }

  return allowedExtensions.some((allowedExtension) => allowedExtension === extension);
}

export function isSafeResearchDownloadFileName(value: unknown): value is string {
  return isAllowedResearchAssetFileName(value, RESEARCH_CONFIG.documents.supportedExtensions);
}

/* =========================================================
   LOCAL ASSET PATH VALIDATION
   ========================================================= */

function isSafeResearchLocalAssetPath(
  value: unknown,
  researchSlug: unknown,
  assetRoot: string,
  allowedExtensions: readonly string[],
): value is string {
  if (typeof value !== "string") {
    return false;
  }

  if (!isCanonicalResearchSlug(researchSlug)) {
    return false;
  }

  if (value.length === 0 || value.length > MAX_ASSET_PATH_LENGTH || value !== value.trim()) {
    return false;
  }

  /*
   * Never accept encoded local paths.
   *
   * Local asset paths are expected to be canonical,
   * lowercase and manually configured.
   *
   * Reject backslashes, query strings and fragments rather
   * than attempting to decode or normalise them.
   */

  if (value.includes("%") || value.includes("\\") || value.includes("?") || value.includes("#")) {
    return false;
  }

  if (!value.startsWith(assetRoot)) {
    return false;
  }

  const relativePath = value.slice(assetRoot.length);

  const segments = relativePath.split("/");

  /*
   * Require the following minimum structure:
   *
   * asset-root / research-slug / filename
   */

  if (segments.length < 2) {
    return false;
  }

  /*
   * An individual research record may only reference
   * local assets in its own dedicated asset directory.
   */

  if (segments[0] !== researchSlug) {
    return false;
  }

  const directorySegments = segments.slice(0, -1);

  const fileName = segments[segments.length - 1];

  for (const segment of directorySegments) {
    if (!isCanonicalResearchAssetStem(segment)) {
      return false;
    }
  }

  return isAllowedResearchAssetFileName(fileName, allowedExtensions);
}

export function isSafeResearchImagePath(value: unknown, researchSlug: unknown): value is string {
  return isSafeResearchLocalAssetPath(
    value,
    researchSlug,
    RESEARCH_CONFIG.gallery.assetRoot,
    RESEARCH_CONFIG.gallery.supportedExtensions,
  );
}

export function isSafeResearchDocumentPath(value: unknown, researchSlug: unknown): value is string {
  return isSafeResearchLocalAssetPath(
    value,
    researchSlug,
    RESEARCH_CONFIG.documents.assetRoot,
    RESEARCH_CONFIG.documents.supportedExtensions,
  );
}

/* =========================================================
   EXTERNAL HOSTNAME VALIDATION
   ========================================================= */

/*
 * Restrict external reference links to conventional,
 * DNS-style hostnames.
 *
 * This intentionally rejects IP literals, single-label
 * hostnames and selected local or reserved suffixes.
 *
 * This function does not perform DNS resolution and
 * must not be treated as an SSRF protection mechanism
 * for server-side requests.
 */

function isAllowedResearchHostname(hostname: string): boolean {
  if (hostname.length === 0 || hostname.length > 253) {
    return false;
  }

  const labels = hostname.split(".");

  if (labels.length < 2) {
    return false;
  }

  for (const label of labels) {
    if (!DNS_LABEL_PATTERN.test(label)) {
      return false;
    }
  }

  const topLevelLabel = labels[labels.length - 1];

  if (!topLevelLabel) {
    return false;
  }

  if (!DNS_TOP_LEVEL_LABEL_PATTERN.test(topLevelLabel)) {
    return false;
  }

  return !DISALLOWED_HOST_SUFFIXES.has(topLevelLabel);
}

/* =========================================================
   EXTERNAL URL VALIDATION
   ========================================================= */

export function isSafeResearchExternalUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  if (value.length === 0 || value.length > MAX_EXTERNAL_URL_LENGTH || value !== value.trim()) {
    return false;
  }

  /*
   * Reject whitespace, control characters, Unicode
   * formatting characters and backslashes before parsing.
   */

  if (UNSAFE_EXTERNAL_CHARACTER_PATTERN.test(value)) {
    return false;
  }

  if (
    INVALID_PERCENT_ENCODING_PATTERN.test(value) ||
    ENCODED_UNSAFE_CHARACTER_PATTERN.test(value)
  ) {
    return false;
  }

  /*
   * Require a complete, explicitly permitted URL scheme.
   * The approved research configuration currently allows
   * HTTPS only.
   */

  const protocol = RESEARCH_CONFIG.security.allowedExternalProtocols.find((allowedProtocol) =>
    value.startsWith(`${allowedProtocol}//`),
  );

  if (!protocol) {
    return false;
  }

  /*
   * Extract the original authority before URL
   * normalisation.
   *
   * This allows explicit ports and credential syntax
   * to be rejected even if a URL parser normalises them.
   */

  const authority = value.slice(protocol.length + 2).split(/[/?#]/u, 1)[0];

  if (!authority || !EXTERNAL_AUTHORITY_PATTERN.test(authority)) {
    return false;
  }

  try {
    const url = new URL(value);

    const approvedProtocol = RESEARCH_CONFIG.security.allowedExternalProtocols.some(
      (allowedProtocol) => allowedProtocol === url.protocol,
    );

    if (!approvedProtocol) {
      return false;
    }

    if (url.username || url.password || url.port) {
      return false;
    }

    /*
     * Reject unexpected hostname normalisation.
     * Ordinary hostname letter-case differences are allowed.
     */

    if (url.hostname !== authority.toLowerCase()) {
      return false;
    }

    if (!isAllowedResearchHostname(url.hostname)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
   EXTERNAL PDF DOCUMENT VALIDATION
   ========================================================= */

/*
 * External document links must use an accepted HTTPS URL
 * and an explicit supported document extension.
 *
 * The URL extension does not prove the remote file's
 * actual MIME type, availability or security.
 *
 * External documents require separate manual review
 * before publication.
 */

export function isSafeResearchExternalDocumentUrl(value: unknown): value is string {
  if (!isSafeResearchExternalUrl(value)) {
    return false;
  }

  const url = new URL(value);

  const pathname = url.pathname.toLowerCase();

  return RESEARCH_CONFIG.documents.supportedExtensions.some((extension) =>
    pathname.endsWith(extension),
  );
}

/* =========================================================
   DOCUMENT SOURCE VALIDATION
   ========================================================= */

export function isSafeResearchDocumentHref(
  value: unknown,
  source: unknown,
  researchSlug: unknown,
): value is string {
  if (!isCanonicalResearchSlug(researchSlug)) {
    return false;
  }

  if (source === "local") {
    return isSafeResearchDocumentPath(value, researchSlug);
  }

  if (source === "external") {
    return isSafeResearchExternalDocumentUrl(value);
  }

  return false;
}
