// @vitest-environment jsdom

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PrivacyPage from "@/app/privacy/page";
import Footer from "@/components/layout/Footer";
import ContributionsGrid from "@/components/sections/contributions/ContributionsGrid";
import { ContactSection } from "@/components/sections/contact/ContactSection";
import { CONTACT_CONFIG } from "@/config/contact.config";
import { getPublishedContributions } from "@/content/contributions";
import { getPublishedExperience } from "@/content/experience";
import { FOOTER_NAVIGATION_ITEMS } from "@/config/navigation.config";

afterEach(cleanup);

describe("Published contribution catalogue", () => {
  it("publishes only the six existing generalised domains and links to public experience", () => {
    const records = getPublishedContributions();
    expect(records.map((record) => record.id)).toEqual([
      "corporate-web-platforms",
      "public-sector-platforms",
      "hospitality-websites",
      "point-of-sale-systems",
      "cloud-applications",
      "mobile-applications",
    ]);
    const publicExperience = new Set(getPublishedExperience().map((record) => record.id));
    for (const record of records) {
      expect(record.published).toBe(true);
      expect(record.experienceIds.every((id) => publicExperience.has(id))).toBe(true);
    }
  });

  it("renders all records and supports filtering by domain", () => {
    const { container } = render(<ContributionsGrid contributions={getPublishedContributions()} />);
    expect(container.querySelectorAll("[data-contribution-card]")).toHaveLength(6);
    const cloud = container.querySelector<HTMLButtonElement>('[data-contribution-filter="cloud"]');
    const all = container.querySelector<HTMLButtonElement>('[data-contribution-filter="all"]');
    if (!cloud || !all) throw new Error("Contribution filter missing");
    fireEvent.click(cloud);
    expect(container.querySelectorAll("[data-contribution-card]")).toHaveLength(1);
    expect(
      container.querySelector("[data-contribution-card]")?.getAttribute("data-contribution-card"),
    ).toBe("cloud-applications");
    fireEvent.click(all);
    expect(container.querySelectorAll("[data-contribution-card]")).toHaveLength(6);
  });
});

describe("Home contact and global footer", () => {
  it("retains all six approved contact links and adds the existing local image", () => {
    const { container } = render(<ContactSection />);
    expect(container.querySelectorAll("#contact [data-contact-method]")).toHaveLength(6);
    expect(container.querySelector("[data-contact-visual] img")?.getAttribute("alt")).toBe("");
    const src = container.querySelector("[data-contact-visual] img")?.getAttribute("src") ?? "";
    expect(decodeURIComponent(src)).toContain("/images/contact/contact_home.png");
  });

  it("exposes all approved footer links, including resume, privacy and contributions", () => {
    const { container } = render(<Footer />);
    for (const route of FOOTER_NAVIGATION_ITEMS) {
      expect(container.querySelector('footer nav a[href="' + route.href + '"]')).not.toBeNull();
    }
    for (const method of Object.values(CONTACT_CONFIG)) {
      expect(container.querySelector('footer a[href="' + method.url + '"]')).not.toBeNull();
    }
    for (const href of ["/resume", "/privacy", "/contributions"]) {
      expect(container.querySelector('footer nav a[href="' + href + '"]')).not.toBeNull();
    }
  });
});

describe("Technical privacy notice", () => {
  it("explains current browser preferences and email-draft handling", () => {
    const { container, getByRole } = render(<PrivacyPage />);
    expect(getByRole("heading", { level: 1, name: "Privacy" })).toBeTruthy();
    expect(container.textContent).toContain("upetha-portfolio-theme");
    expect(container.textContent).toContain("upetha-portfolio-animation");
    expect(container.textContent).toContain("upetha-portfolio-sidebar");
    expect(container.textContent).toContain("upetha-portfolio-globe-intro-v1");
    expect(container.textContent).toContain("email draft");
    expect(container.querySelector('a[href="' + CONTACT_CONFIG.email.url + '"]')).not.toBeNull();
  });
});
