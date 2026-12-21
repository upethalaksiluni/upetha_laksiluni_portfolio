// @vitest-environment jsdom

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ContactSection } from "@/components/sections/contact/ContactSection";
import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import { CONTACT_CONFIG } from "@/config/contact.config";
import { getResumeDocuments, parseResumeFilename } from "@/lib/resumes/resumes.server";

afterEach(cleanup);

describe("Resume catalogue", () => {
  it("recognizes only the approved filename convention", () => {
    expect(parseResumeFilename("Upetha Laksiluni.pdf")).toEqual({ role: null });
    expect(parseResumeFilename("Upetha Laksiluni (Software Engineer).pdf")).toEqual({
      role: "Software Engineer",
    });
    expect(parseResumeFilename("Upetha Laksiluni (Business_Analyst).pdf")).toEqual({
      role: "Business Analyst",
    });
    expect(parseResumeFilename("other.pdf")).toBeNull();
    expect(parseResumeFilename("Upetha Laksiluni ().pdf")).toBeNull();
  });

  it("discovers common and role CVs with encoded URLs and excludes other files", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "portfolio-resumes-"));
    try {
      for (const name of [
        "Upetha Laksiluni (QA Engineer).pdf",
        "Upetha Laksiluni.pdf",
        "Upetha Laksiluni (Business_Analyst).pdf",
        "unrelated.pdf",
      ]) {
        writeFileSync(path.join(dir, name), "%PDF-1.7\n");
      }
      mkdirSync(path.join(dir, "Upetha Laksiluni (Nested).pdf"));
      const documents = getResumeDocuments(dir);
      expect(documents.map((doc) => doc.role)).toEqual([null, "Business Analyst", "QA Engineer"]);
      expect(documents[0]?.href).toBe("/documents/resumes/Upetha%20Laksiluni.pdf");
      const { container } = render(<ResumeCatalogue documents={documents} />);
      expect(container.querySelectorAll("[data-resume-document]")).toHaveLength(3);
      expect(container.querySelectorAll("a[download]")).toHaveLength(3);
      expect(container.querySelector("a[download]")?.getAttribute("download")).toBe(
        "Upetha Laksiluni.pdf",
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("does not render placeholders or broken download links for an empty catalogue", () => {
    const { container } = render(<ResumeCatalogue documents={[]} />);
    expect(container.querySelectorAll("a[download]")).toHaveLength(0);
    expect(container.textContent).toContain("No CVs are currently available");
  });

  it("rejects a matching file that does not have a PDF signature", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "portfolio-resumes-"));
    try {
      writeFileSync(path.join(dir, "Upetha Laksiluni.pdf"), "not a PDF");
      expect(() => getResumeDocuments(dir)).toThrow("Invalid resume PDF signature");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("Approved contact details", () => {
  it("renders exactly the approved contact methods with safe external links", () => {
    const { container } = render(<ContactSection />);
    expect(container.querySelectorAll("#contact [data-contact-method]")).toHaveLength(6);
    for (const [id, method] of Object.entries(CONTACT_CONFIG)) {
      const link = container.querySelector(`[data-contact-method="${id}"]`);
      expect(link?.getAttribute("href")).toBe(method.url);
      if (method.url.startsWith("https://")) {
        expect(link?.getAttribute("target")).toBe("_blank");
        expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
      } else {
        expect(link?.hasAttribute("target")).toBe(false);
      }
    }
  });
});
describe("Expanded professional CV pack", () => {
  const master = "Upetha_Laksiluni_Master_CV.pdf";
  const roleFiles = [
    "Upetha_Laksiluni_AI_Application_Developer.pdf",
    "Upetha_Laksiluni_Application_Support_Engineer.pdf",
    "Upetha_Laksiluni_Backend_Developer.pdf",
    "Upetha_Laksiluni_Business_Analyst.pdf",
    "Upetha_Laksiluni_Business_Intelligence_Analyst.pdf",
    "Upetha_Laksiluni_Business_Process_Automation_Developer.pdf",
    "Upetha_Laksiluni_Database_Developer.pdf",
    "Upetha_Laksiluni_DevOps_Engineer.pdf",
    "Upetha_Laksiluni_Frontend_Developer.pdf",
    "Upetha_Laksiluni_Full_Stack_Developer.pdf",
    "Upetha_Laksiluni_Java_Software_Engineer.pdf",
    "Upetha_Laksiluni_Mobile_Application_Developer.pdf",
    "Upetha_Laksiluni_Project_Coordinator.pdf",
    "Upetha_Laksiluni_Python_Developer.pdf",
    "Upetha_Laksiluni_Research_Development_Associate.pdf",
    "Upetha_Laksiluni_Software_Engineer.pdf",
    "Upetha_Laksiluni_Software_Quality_Assurance_Engineer.pdf",
    "Upetha_Laksiluni_Technical_Business_Analyst.pdf",
  ];

  it("recognizes the master, every supplied role and both naming conventions", () => {
    expect(parseResumeFilename(master)).toEqual({ role: null });
    expect(parseResumeFilename("Upetha Laksiluni.pdf")).toEqual({ role: null });
    for (const filename of roleFiles) {
      const role = filename.slice("Upetha_Laksiluni_".length, -4).replace(/_/g, " ");
      expect(parseResumeFilename(filename)).toEqual({ role });
    }
    expect(parseResumeFilename("Upetha Laksiluni (Backend_Developer).pdf")).toEqual({
      role: "Backend Developer",
    });
    expect(parseResumeFilename("Upetha_Laksiluni_.pdf")).toBeNull();
    expect(parseResumeFilename("Upetha_Laksiluni_Software_Engineer.docx")).toBeNull();
    expect(parseResumeFilename("Unrelated.pdf")).toBeNull();
  });

  it("renders 19 documents, puts the master first and suppresses the old general duplicate", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "portfolio-resume-pack-"));
    try {
      for (const filename of [master, ...roleFiles, "Upetha Laksiluni.pdf", "unrelated.pdf"]) {
        writeFileSync(path.join(dir, filename), "%PDF-1.7\n");
      }
      mkdirSync(path.join(dir, "Upetha_Laksiluni_Nested_Folder.pdf"));
      const docs = getResumeDocuments(dir);
      expect(docs).toHaveLength(19);
      expect(docs[0]).toMatchObject({
        filename: master,
        role: null,
        href: "/documents/resumes/" + master,
      });
      expect(docs.filter((doc) => doc.role === null)).toHaveLength(1);
      expect(
        docs
          .slice(1)
          .map((doc) => doc.filename)
          .sort(),
      ).toEqual([...roleFiles].sort());
      const { container } = render(<ResumeCatalogue documents={docs} />);
      const cards = Array.from(container.querySelectorAll("[data-resume-document]"));
      expect(cards).toHaveLength(19);
      expect(cards[0]?.getAttribute("data-resume-document")).toBe(master);
      for (const doc of docs) {
        const card = cards.find(
          (item) => item.getAttribute("data-resume-document") === doc.filename,
        );
        expect(card?.querySelector("a[download]")?.getAttribute("href")).toBe(doc.href);
        expect(card?.querySelector("a[download]")?.getAttribute("download")).toBe(doc.filename);
        expect(card?.querySelector('a[target="_blank"]')?.getAttribute("href")).toBe(doc.href);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prefers the legacy general CV only when no master file is present", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "portfolio-resume-fallback-"));
    try {
      writeFileSync(path.join(dir, "Upetha Laksiluni.pdf"), "%PDF-1.7\n");
      writeFileSync(path.join(dir, "Upetha_Laksiluni_AI_Application_Developer.pdf"), "%PDF-1.7\n");
      expect(getResumeDocuments(dir)[0]?.filename).toBe("Upetha Laksiluni.pdf");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects invalid master or role PDF signatures rather than creating broken cards", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "portfolio-resume-invalid-"));
    try {
      writeFileSync(path.join(dir, master), "not a PDF");
      expect(() => getResumeDocuments(dir)).toThrow("Invalid resume PDF signature");
      rmSync(path.join(dir, master));
      writeFileSync(path.join(dir, "Upetha_Laksiluni_AI_Application_Developer.pdf"), "not a PDF");
      expect(() => getResumeDocuments(dir)).toThrow("Invalid resume PDF signature");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
