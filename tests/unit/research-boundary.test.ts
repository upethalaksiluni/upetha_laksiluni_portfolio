import { readFileSync } from "node:fs";

import ts from "typescript";

import { describe, expect, it } from "vitest";

/* =========================================================
   REQUIRED SERVER-ONLY RESEARCH MODULES
   ========================================================= */

const SERVER_ONLY_RESEARCH_MODULES = [
  "index.ts",
  "public.server.ts",
  "wearable-protection.ts",
  "decoy-stego-communication.ts",
  "ar-residential-planning.ts",
] as const;

/* =========================================================
   SOURCE-LEVEL MODULE BOUNDARY INSPECTION
   ========================================================= */

/*
 * Inspect the TypeScript syntax tree instead of relying
 * on a text search.
 *
 * Comments, string literals and type-only imports do not
 * satisfy the required side-effect import boundary.
 *
 * These source-level tests protect the intended module
 * architecture. They do not replace a Next.js build-time
 * enforcement test.
 */

function hasServerOnlyMarker(fileName: string, sourceText: string): boolean {
  const sourceFile = ts.createSourceFile(
    fileName,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  return sourceFile.statements.some((statement) => {
    if (!ts.isImportDeclaration(statement)) {
      return false;
    }

    if (statement.importClause !== undefined) {
      return false;
    }

    return (
      ts.isStringLiteral(statement.moduleSpecifier) &&
      statement.moduleSpecifier.text === "server-only"
    );
  });
}

/* =========================================================
   INTERNAL RESEARCH BOUNDARY REGRESSION
   ========================================================= */

describe("Research server-only module boundaries", () => {
  it.each(SERVER_ONLY_RESEARCH_MODULES)(
    "requires a runtime server-only marker in %s",
    (fileName) => {
      const sourceUrl = new URL(`../../src/content/research/${fileName}`, import.meta.url);

      const sourceText = readFileSync(sourceUrl, "utf8");

      expect(hasServerOnlyMarker(fileName, sourceText)).toBe(true);
    },
  );
});
