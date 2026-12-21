// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import {
  ACADEMIC_RECORDS,
  CREDENTIAL_RECORDS,
  formatAcademicDate,
  getCredentialsByCategory,
} from "@/content/academic.server";

import EducationPage from "@/app/education/page";
import CredentialsPage from "@/app/credentials/page";

afterEach(cleanup);

describe("Academic publication content", () => {
  it("maintains unique academic identifiers", () => {
    const ids = ACADEMIC_RECORDS.map((record) => record.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("preserves the official diploma classification and credits", () => {
    const diploma = ACADEMIC_RECORDS.find((record) => record.id === "higher-diploma");

    expect(diploma?.title).toBe("Higher Diploma in Computing and Software Engineering");

    expect(diploma?.classification).toBe("Merit");

    expect(diploma?.credits).toBe(240);

    expect(diploma?.awardDate).toBe("2025-11-17");
    expect(diploma?.evidence).toBe("document-reviewed");
  });

  it("does not prematurely mark the degree as completed", () => {
    const degree = ACADEMIC_RECORDS.find((record) => record.kind === "degree");

    expect(degree?.status).toBe("in-progress");
    expect(degree?.awardDate).toBeUndefined();
    expect(degree?.classification).toBeUndefined();
  });

  it("does not invent an additional-study qualification", () => {
    const study = ACADEMIC_RECORDS.find((record) => record.kind === "additional-study");

    expect(study?.status).toBe("completed-graduation-pending");

    expect(study?.evidence).toBe("self-reported");
    expect(study?.awardDate).toBeUndefined();
  });

  it("maintains unique credential identifiers", () => {
    const ids = CREDENTIAL_RECORDS.map((record) => record.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("classifies AWS Academy as professional training", () => {
    const aws = CREDENTIAL_RECORDS.find((record) => record.id === "aws-academy-cloud-foundations");

    expect(aws?.category).toBe("professional-training");
    expect(aws?.title).toBe("AWS Academy Cloud Foundations");
    expect(aws?.durationHours).toBe(40);
    expect(aws?.completionDate).toBe("2026-05-07");
    expect(aws?.issueDate).toBe("2026-06-17");
  });

  it("does not treat reported courses as document-reviewed", () => {
    const courses = getCredentialsByCategory("course-learning");

    expect(courses.length).toBeGreaterThan(0);

    expect(
      courses.every(
        (record) => record.evidence === "self-reported" && record.documentStatus === "not-reviewed",
      ),
    ).toBe(true);
  });

  it("keeps reviewed supporting documents private", () => {
    const reviewed = CREDENTIAL_RECORDS.filter((record) => record.evidence === "document-reviewed");

    expect(reviewed).toHaveLength(2);

    expect(reviewed.every((record) => record.documentStatus === "private")).toBe(true);
  });

  it("formats award dates deterministically", () => {
    expect(formatAcademicDate("2025-11-17")).toBe("17 November 2025");
  });
});

describe("Education and credentials routes", () => {
  it("renders the education route", () => {
    render(<EducationPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Education",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "BSc (Hons) Business Information Systems (Top-Up)",
      }),
    ).toBeTruthy();
  });

  it("connects education to credential information", () => {
    render(<EducationPage />);

    expect(
      screen
        .getByRole("link", {
          name: "View credential information",
        })
        .getAttribute("href"),
    ).toBe("/credentials#higher-diploma");

    expect(
      screen
        .getByRole("link", {
          name: "Explore credentials",
        })
        .getAttribute("href"),
    ).toBe("/credentials");
  });

  it("renders the credential categories", () => {
    render(<CredentialsPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Credentials",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "Professional training",
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        name: "Reported course learning",
      }),
    ).toBeTruthy();
  });

  it("does not disclose private certificate documents", () => {
    const { container } = render(<CredentialsPage />);

    expect(
      container.querySelector('a[href$=".pdf"], iframe, embed, object, [download]'),
    ).toBeNull();

    expect(
      screen.getAllByText(
        "Complete supporting documents are held privately. Only approved previews are publicly displayed.",
      ),
    ).toHaveLength(2);
  });

  it("connects credentials back to education", () => {
    render(<CredentialsPage />);

    expect(
      screen
        .getByRole("link", {
          name: "View education",
        })
        .getAttribute("href"),
    ).toBe("/education");
  });
});
