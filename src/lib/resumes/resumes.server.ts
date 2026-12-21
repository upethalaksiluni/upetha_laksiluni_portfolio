import "server-only";

import { closeSync, openSync, readSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const RESUME_DIRECTORY = path.join(process.cwd(), "public", "documents", "resumes");
const COMMON_FILENAME = "Upetha Laksiluni.pdf";
const MASTER_FILENAME = "Upetha_Laksiluni_Master_CV.pdf";

function isMasterFilename(filename: string): boolean {
  return filename.toLowerCase() === MASTER_FILENAME.toLowerCase();
}

export interface ResumeDocument {
  readonly filename: string;
  readonly role: string | null;
  readonly href: string;
  readonly sizeBytes: number;
}

export function parseResumeFilename(filename: string): { role: string | null } | null {
  if (filename.toLowerCase() === COMMON_FILENAME.toLowerCase() || isMasterFilename(filename)) {
    return { role: null };
  }

  const match =
    /^Upetha_Laksiluni_([A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)*)\.pdf$/i.exec(filename) ??
    /^Upetha Laksiluni \(([^()]+)\)\.pdf$/i.exec(filename);
  const role = match?.[1]?.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  return role ? { role } : null;
}

function hasPdfSignature(filename: string): boolean {
  const fd = openSync(filename, "r");
  try {
    const signature = Buffer.alloc(5);
    return (
      readSync(fd, signature, 0, signature.length, 0) === 5 &&
      signature.toString("ascii") === "%PDF-"
    );
  } finally {
    closeSync(fd);
  }
}

export function getResumeDocuments(directory = RESUME_DIRECTORY): readonly ResumeDocument[] {
  let entries;
  try {
    entries = readdirSync(/*turbopackIgnore: true*/ directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  // Prefer the new master CV. The old generic filename remains a supported fallback,
  // but must not produce a second general-resume card if both files exist.
  const hasMaster = entries.some((entry) => entry.isFile() && isMasterFilename(entry.name));
  const documents: ResumeDocument[] = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const parsed = parseResumeFilename(entry.name);
    if (!parsed) continue;
    if (parsed.role === null && hasMaster && !isMasterFilename(entry.name)) continue;
    const filename = path.join(/*turbopackIgnore: true*/ directory, entry.name);
    if (!hasPdfSignature(filename)) {
      throw new Error("Invalid resume PDF signature: " + entry.name);
    }
    documents.push({
      filename: entry.name,
      role: parsed.role,
      href: "/documents/resumes/" + encodeURIComponent(entry.name),
      sizeBytes: statSync(/*turbopackIgnore: true*/ filename).size,
    });
  }

  return documents.sort((a, b) => {
    if (a.role === null) return b.role === null ? 0 : -1;
    if (b.role === null) return 1;
    return a.role.localeCompare(b.role, "en") || a.filename.localeCompare(b.filename, "en");
  });
}
