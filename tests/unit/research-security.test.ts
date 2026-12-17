import { describe, expect, it } from "vitest";

import {
  isCanonicalResearchId,
  isCanonicalResearchSlug,
  isSafeResearchDocumentHref,
  isSafeResearchDocumentPath,
  isSafeResearchDownloadFileName,
  isSafeResearchExternalDocumentUrl,
  isSafeResearchExternalUrl,
  isSafeResearchImagePath,
} from "@/lib/research/research-security";

const RESEARCH_SLUG = "decoy-stego-cryptography";

const OTHER_RESEARCH_SLUG = "ar-ai-residential-planning";

const IMAGE_ROOT = `/images/research/${RESEARCH_SLUG}`;

const DOCUMENT_ROOT = `/documents/research/${RESEARCH_SLUG}`;

describe("Research security validation", () => {
  /* =======================================================
     CANONICAL IDENTIFIERS
     ======================================================= */

  it("RSEC-001: accepts canonical research identifiers and slugs", () => {
    const validIdentifiers = [
      "wearable-ballistic-protection",
      "decoy-stego-cryptography",
      "ar-ai-residential-planning",
      "research-2026",
      "research",
      "a".repeat(128),
    ];

    for (const value of validIdentifiers) {
      expect(isCanonicalResearchId(value), value).toBe(true);

      expect(isCanonicalResearchSlug(value), value).toBe(true);
    }
  });

  it("RSEC-002: rejects invalid and non-canonical identifiers", () => {
    const invalidIdentifiers: readonly unknown[] = [
      undefined,
      null,
      false,
      123,
      {},
      [],
      "",
      "Research",
      " research",
      "research ",
      "research\n",
      "research name",
      "research_name",
      "-research",
      "research-",
      "research--project",
      "research/project",
      "research\\project",
      "research.project",
      ".",
      "..",
      "%72esearch",
      "research?",
      "research#",
      "research\u0000",
      "a".repeat(129),
      "con",
      "prn",
      "aux",
      "nul",
      "com1",
      "lpt9",
    ];

    for (const value of invalidIdentifiers) {
      expect(isCanonicalResearchId(value), String(value)).toBe(false);

      expect(isCanonicalResearchSlug(value), String(value)).toBe(false);
    }
  });

  /* =======================================================
     RESEARCH IMAGE PATHS
     ======================================================= */

  it("RSEC-003: accepts canonical research-specific image paths", () => {
    const validPaths = [
      `${IMAGE_ROOT}/cover.jpg`,
      `${IMAGE_ROOT}/cover.jpeg`,
      `${IMAGE_ROOT}/cover.png`,
      `${IMAGE_ROOT}/cover.webp`,
      `${IMAGE_ROOT}/cover.avif`,
      `${IMAGE_ROOT}/gallery/framework-diagram.png`,
      `${IMAGE_ROOT}/gallery/architecture/overview.webp`,
    ];

    for (const value of validPaths) {
      expect(isSafeResearchImagePath(value, RESEARCH_SLUG), value).toBe(true);
    }
  });

  it("RSEC-004: rejects unsafe or malformed research image paths", () => {
    const invalidPaths: readonly unknown[] = [
      undefined,
      null,
      123,
      {},
      [],
      "",
      "cover.jpg",
      `/images/research/cover.jpg`,
      `${IMAGE_ROOT}/`,
      `${IMAGE_ROOT}//cover.jpg`,
      `${IMAGE_ROOT}/gallery//cover.jpg`,
      `${IMAGE_ROOT}/../cover.jpg`,
      `${IMAGE_ROOT}/./cover.jpg`,
      `${IMAGE_ROOT}/.../cover.jpg`,
      `${IMAGE_ROOT}/%2e%2e/cover.jpg`,
      `${IMAGE_ROOT}/%252e%252e/cover.jpg`,
      `${IMAGE_ROOT}/gallery%2fcover.jpg`,
      `${IMAGE_ROOT}/gallery%5ccover.jpg`,
      `${IMAGE_ROOT}/cover%20image.jpg`,
      `${IMAGE_ROOT}/cover.jpg?version=1`,
      `${IMAGE_ROOT}/cover.jpg#image`,
      `${IMAGE_ROOT}\\cover.jpg`,
      `${IMAGE_ROOT}/cover image.jpg`,
      `${IMAGE_ROOT}/Cover.jpg`,
      `${IMAGE_ROOT}/cover.JPG`,
      `${IMAGE_ROOT}/cover.svg`,
      `${IMAGE_ROOT}/cover.gif`,
      `${IMAGE_ROOT}/cover.pdf`,
      `${IMAGE_ROOT}/cover.exe`,
      `${IMAGE_ROOT}/cover.jpg.exe`,
      `${IMAGE_ROOT}/cover.backup.jpg`,
      `${IMAGE_ROOT}/.jpg`,
      `${IMAGE_ROOT}/con.jpg`,
      `${IMAGE_ROOT}/aux/cover.jpg`,
      `${IMAGE_ROOT}/cover.jpg\n`,
      `${IMAGE_ROOT}/${"a".repeat(600)}.jpg`,
      "https://example.org/cover.jpg",
      "//example.org/cover.jpg",
      "/images/projects/portfolio/cover.jpg",
      "/documents/research/research/cover.jpg",
    ];

    for (const value of invalidPaths) {
      expect(isSafeResearchImagePath(value, RESEARCH_SLUG), String(value)).toBe(false);
    }
  });

  it("RSEC-005: prevents cross-record image access and invalid record scopes", () => {
    const otherResearchImage = `/images/research/${OTHER_RESEARCH_SLUG}/cover.jpg`;

    expect(isSafeResearchImagePath(otherResearchImage, RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchImagePath(`${IMAGE_ROOT}/cover.jpg`, OTHER_RESEARCH_SLUG)).toBe(false);

    const invalidResearchSlugs: readonly unknown[] = [
      undefined,
      null,
      "",
      "../research",
      "Research",
      "research%2fname",
      "con",
    ];

    for (const slug of invalidResearchSlugs) {
      expect(isSafeResearchImagePath(`${IMAGE_ROOT}/cover.jpg`, slug), String(slug)).toBe(false);
    }
  });

  /* =======================================================
     RESEARCH PDF PATHS
     ======================================================= */

  it("RSEC-006: accepts canonical research PDF paths", () => {
    const validPaths = [
      `${DOCUMENT_ROOT}/abstract.pdf`,
      `${DOCUMENT_ROOT}/proposal.pdf`,
      `${DOCUMENT_ROOT}/presentation.pdf`,
      `${DOCUMENT_ROOT}/reports/research-summary.pdf`,
    ];

    for (const value of validPaths) {
      expect(isSafeResearchDocumentPath(value, RESEARCH_SLUG), value).toBe(true);
    }
  });

  it("RSEC-007: rejects unsafe or unrelated document paths", () => {
    const invalidPaths: readonly unknown[] = [
      undefined,
      null,
      123,
      {},
      "",
      "abstract.pdf",
      `${DOCUMENT_ROOT}/../proposal.pdf`,
      `${DOCUMENT_ROOT}/%2e%2e/proposal.pdf`,
      `${DOCUMENT_ROOT}/%252e%252e/proposal.pdf`,
      `${DOCUMENT_ROOT}/report%20file.pdf`,
      `${DOCUMENT_ROOT}/report.docx`,
      `${DOCUMENT_ROOT}/report.html`,
      `${DOCUMENT_ROOT}/report.svg`,
      `${DOCUMENT_ROOT}/report.zip`,
      `${DOCUMENT_ROOT}/report.exe`,
      `${DOCUMENT_ROOT}/report.pdf.exe`,
      `${DOCUMENT_ROOT}/report.PDF`,
      `${DOCUMENT_ROOT}/report.pdf?download=1`,
      `${DOCUMENT_ROOT}/report.pdf#page=1`,
      `${DOCUMENT_ROOT}\\report.pdf`,
      `${DOCUMENT_ROOT}//report.pdf`,
      `${DOCUMENT_ROOT}/nul.pdf`,
      `/documents/research/${OTHER_RESEARCH_SLUG}/abstract.pdf`,
      `${IMAGE_ROOT}/abstract.pdf`,
      "/documents/credentials/abstract.pdf",
      "https://example.org/report.pdf",
    ];

    for (const value of invalidPaths) {
      expect(isSafeResearchDocumentPath(value, RESEARCH_SLUG), String(value)).toBe(false);
    }
  });

  /* =======================================================
     PDF DOWNLOAD FILENAMES
     ======================================================= */

  it("RSEC-008: accepts safe download filenames and rejects unsafe names", () => {
    const validNames = [
      "research-abstract.pdf",
      "research-proposal.pdf",
      "presentation-2026.pdf",
      "technical-report.pdf",
    ];

    for (const value of validNames) {
      expect(isSafeResearchDownloadFileName(value), value).toBe(true);
    }

    const invalidNames: readonly unknown[] = [
      undefined,
      null,
      123,
      "",
      "../report.pdf",
      "reports/report.pdf",
      "reports\\report.pdf",
      "report.exe",
      "report.pdf.exe",
      "report.PDF",
      "report name.pdf",
      "report%20name.pdf",
      "report.pdf?download=1",
      "report.pdf#page=1",
      "con.pdf",
      "com1.pdf",
      "aux.pdf",
      ".pdf",
      "report.backup.pdf",
      "report.pdf\n",
      `${"a".repeat(129)}.pdf`,
    ];

    for (const value of invalidNames) {
      expect(isSafeResearchDownloadFileName(value), String(value)).toBe(false);
    }
  });

  /* =======================================================
     EXTERNAL HTTPS REFERENCES
     ======================================================= */

  it("RSEC-009: accepts conventional HTTPS reference URLs", () => {
    const validUrls = [
      "https://doi.org/10.6028/NIST.SP.800-38D",
      "https://doi.org/10.1016/j.cosrev.2020.100316",
      "https://www.sciencedirect.com/",
      "https://www.nist.gov/",
      "https://example.org",
      "https://example.org/research/paper",
      "https://EXAMPLE.ORG/research/paper",
      "https://example.org/paper?version=2",
      "https://example.org/paper#section",
      "https://example.org/research/file%20name",
    ];

    for (const value of validUrls) {
      expect(isSafeResearchExternalUrl(value), value).toBe(true);
    }
  });

  it("RSEC-010: rejects malformed URLs, unsafe protocols and unwanted authorities", () => {
    const invalidUrls: readonly unknown[] = [
      undefined,
      null,
      true,
      123,
      {},
      [],
      "",
      "example.org",
      "//example.org",
      "http://example.org",
      "ftp://example.org",
      "file:///private/document.pdf",
      "javascript:alert(1)",
      "data:text/plain,example",
      "mailto:research@example.org",
      "https:example.org",
      "https:/example.org",
      "https:///example.org",
      "https://",
      "https://?query=example",
      "https://#section",
      " https://example.org",
      "https://example.org ",
      "https://example.org/test path",
      "https://example.org/\npath",
      "https://example.org/\u0000",
      "https://example.org/\u007f",
      "https://example.org/\u202e",
      "https://example.org/%",
      "https://example.org/%zz",
      "https://example.org/%00",
      "https://example.org/%0a",
      "https://example.org/%0D",
      "https://example.org/%5c",
      "https://example.org\\path",
      "https://user@example.org",
      "https://user:password@example.org",
      "https://@example.org",
      "https://example.org:443",
      "https://example.org:8080",
      "https://example.org:",
      "https://localhost",
      "https://localhost.local",
      "https://service.internal",
      "https://service.lan",
      "https://service.local",
      "https://127.0.0.1",
      "https://192.168.1.1",
      "https://[::1]",
      "https://2130706433",
      "https://0x7f000001",
      "https://example..org",
      "https://example.org.",
      "https://-example.org",
      "https://example-.org",
      "https://example_org.com",
      "https://%65xample.org",
      `https://example.org/${"a".repeat(2050)}`,
    ];

    for (const value of invalidUrls) {
      expect(isSafeResearchExternalUrl(value), String(value)).toBe(false);
    }
  });

  /* =======================================================
     EXTERNAL PDF DOCUMENT LINKS
     ======================================================= */

  it("RSEC-011: accepts explicit HTTPS PDF links only", () => {
    const validUrls = [
      "https://example.org/research/report.pdf",
      "https://example.org/research/report.PDF",
      "https://example.org/report.pdf?version=2",
      "https://example.org/report.pdf#page=1",
    ];

    for (const value of validUrls) {
      expect(isSafeResearchExternalDocumentUrl(value), value).toBe(true);
    }

    const invalidUrls: readonly unknown[] = [
      undefined,
      null,
      "",
      "http://example.org/report.pdf",
      "https://example.org/report.docx",
      "https://example.org/report.exe",
      "https://example.org/report.pdf.exe",
      "https://example.org/download?file=report.pdf",
      "https://example.org/#report.pdf",
      "https://example.org:443/report.pdf",
      "https://user@example.org/report.pdf",
      "https://localhost/report.pdf",
      `${DOCUMENT_ROOT}/report.pdf`,
    ];

    for (const value of invalidUrls) {
      expect(isSafeResearchExternalDocumentUrl(value), String(value)).toBe(false);
    }
  });

  /* =======================================================
     DOCUMENT SOURCE DISPATCH
     ======================================================= */

  it("RSEC-012: validates document links according to their declared source", () => {
    const localDocument = `${DOCUMENT_ROOT}/abstract.pdf`;

    const externalDocument = "https://example.org/abstract.pdf";

    expect(isSafeResearchDocumentHref(localDocument, "local", RESEARCH_SLUG)).toBe(true);

    expect(isSafeResearchDocumentHref(externalDocument, "external", RESEARCH_SLUG)).toBe(true);

    expect(isSafeResearchDocumentHref(externalDocument, "local", RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchDocumentHref(localDocument, "external", RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchDocumentHref(localDocument, "unknown", RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchDocumentHref(localDocument, undefined, RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchDocumentHref(localDocument, "local", OTHER_RESEARCH_SLUG)).toBe(false);

    expect(isSafeResearchDocumentHref(externalDocument, "external", "../invalid")).toBe(false);
  });
});
