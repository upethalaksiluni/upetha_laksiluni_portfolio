// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render, screen, within } from "@testing-library/react";

import LeadershipPage, { metadata } from "@/app/leadership/page";

import { LEADERSHIP_RECORDS, getLeadershipRecords } from "@/content/leadership.server";

import { NAVIGATION_ITEMS, FOOTER_NAVIGATION_ITEMS } from "@/config/navigation.config";

import { getActiveNavigationItem, getNavigationPageTitle } from "@/lib/utils/navigation";

afterEach(cleanup);

describe("Leadership content integrity", () => {
  it("contains exactly two distinct leadership records", () => {
    const records = getLeadershipRecords();

    expect(records).toHaveLength(2);

    expect(new Set(records.map((record) => record.id)).size).toBe(2);
  });

  it("preserves the supported batch representative role", () => {
    const record = LEADERSHIP_RECORDS[0];

    expect(record.title).toBe("Batch Representative");
    expect(record.organisation).toBe("ICBT Campus");
    expect(record.batch).toBe("25");
    expect(record.status).toBe("current-role");
    expect(record.evidence).toBe("self-reported");
  });

  it("does not invent a Rotaract office or participation period", () => {
    const record = LEADERSHIP_RECORDS[1];

    expect(record.role).toBe("Participant");
    expect(record.status).toBe("reported-participation");
    expect(record).not.toHaveProperty("period");
    expect(record.activities).toHaveLength(0);
  });

  it("preserves evidence classifications", () => {
    expect(LEADERSHIP_RECORDS.every((record) => record.evidence === "self-reported")).toBe(true);
  });
});

describe("Leadership page", () => {
  it("renders the heading and both leadership records", () => {
    const { container } = render(<LeadershipPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Leadership & Activities",
      }),
    ).toBeTruthy();

    expect(container.querySelectorAll("[data-leadership-record]")).toHaveLength(2);
  });

  it("renders Rotaract participation without fabricated responsibilities", () => {
    const { container } = render(<LeadershipPage />);

    const card = container.querySelector('[data-leadership-record="rotaract-icbt-participation"]');

    expect(card).not.toBeNull();

    expect(within(card as HTMLElement).getByText("Participant", { exact: true })).toBeTruthy();

    expect(
      within(card as HTMLElement).queryByRole("heading", {
        name: "Responsibilities and activities",
      }),
    ).toBeNull();
  });

  it("provides related education and experience links", () => {
    render(<LeadershipPage />);

    expect(
      screen
        .getByRole("link", {
          name: "Explore education",
        })
        .getAttribute("href"),
    ).toBe("/education");

    expect(
      screen
        .getByRole("link", {
          name: "Explore experience",
        })
        .getAttribute("href"),
    ).toBe("/experience");
  });

  it("integrates leadership navigation and development metadata", () => {
    const item = NAVIGATION_ITEMS.find((entry) => entry.id === "leadership");

    expect(item?.availability).toBe("available");
    expect(item?.href).toBe("/leadership");

    expect(FOOTER_NAVIGATION_ITEMS.some((entry) => entry.id === "leadership")).toBe(true);

    expect(getActiveNavigationItem("/leadership")?.id).toBe("leadership");

    expect(getNavigationPageTitle("/leadership")).toBe("Leadership");

    expect(metadata.robots).toEqual({
      index: false,
      follow: false,
    });
  });
});
