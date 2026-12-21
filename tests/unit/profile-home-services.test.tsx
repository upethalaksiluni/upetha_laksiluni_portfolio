// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import AboutSection from "@/components/sections/about/AboutSection";
import Footer from "@/components/layout/Footer";
import HomeServices from "@/components/sections/home/HomeServices";
import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import { SITE_CONFIG } from "@/config/site.config";
import { SERVICE_CATEGORIES, SERVICES } from "@/content/services/catalogue";
import { SERVICE_MEDIA } from "@/content/services/media";

afterEach(cleanup);

describe("Shared public profile portrait", () => {
  it.each(["summary", "full"] as const)("uses the existing image in About (%s)", (variant) => {
    const { container } = render(<AboutSection variant={variant} />);
    const avatar = container.querySelector('[data-profile-portrait="about"] img');
    expect(avatar).not.toBeNull();
    expect(decodeURIComponent(avatar?.getAttribute("src") ?? "")).toContain(
      SITE_CONFIG.identity.profileImage,
    );
    expect(avatar?.getAttribute("alt")).toBe("");
    expect(container.textContent).not.toMatch(/\bUL\s*\/\s*0[12]\b/);
    expect(container.querySelector('[data-profile-portrait="about"]')?.textContent).toBe("");
  });

  it("uses the same portrait in the global footer without replacing the home link", () => {
    const { container } = render(<Footer />);
    const avatar = container.querySelector('[data-profile-portrait="footer"] img');
    expect(decodeURIComponent(avatar?.getAttribute("src") ?? "")).toContain(
      SITE_CONFIG.identity.profileImage,
    );
    expect(avatar?.getAttribute("alt")).toBe("");
    expect(container.querySelector('[data-profile-portrait="footer"]')?.textContent).toBe("");
    expect(avatar?.closest("a")?.getAttribute("href")).toBe("/");
    expect(container.querySelector('footer a[href="/resume"]')).not.toBeNull();
  });
});

describe("Resume portrait and catalogue", () => {
  it("shows the shared profile image and maintains general and role CV downloads", () => {
    const documents = [
      {
        filename: "Upetha_Laksiluni_Master_CV.pdf",
        role: null,
        href: "/documents/resumes/Upetha_Laksiluni_Master_CV.pdf",
        sizeBytes: 4096,
      },
      {
        filename: "Upetha_Laksiluni_Software_Engineer.pdf",
        role: "Software Engineer",
        href: "/documents/resumes/Upetha_Laksiluni_Software_Engineer.pdf",
        sizeBytes: 4096,
      },
    ];
    const { container } = render(<ResumeCatalogue documents={documents} />);
    const portrait = container.querySelector('[data-profile-portrait="resume"] img');
    expect(portrait).not.toBeNull();
    expect(decodeURIComponent(portrait?.getAttribute("src") ?? "")).toContain(
      SITE_CONFIG.identity.profileImage,
    );
    expect(portrait?.getAttribute("alt")).toBe("");
    expect(container.querySelector("h1")?.textContent).toBe("Resume & CVs");
    expect(container.textContent).toContain("2 CVs available");
    expect(container.querySelectorAll("[data-resume-document]")).toHaveLength(2);
    expect(
      Array.from(container.querySelectorAll("a[download]"), (link) => link.getAttribute("href")),
    ).toEqual(documents.map((doc) => doc.href));
  });
});

describe("Homepage service overview", () => {
  it("removes the standalone decorative strip while retaining service category images", () => {
    const { container } = render(<HomeServices />);
    expect(container.querySelectorAll("[data-home-service-visual]")).toHaveLength(0);
    expect(container.querySelectorAll("[data-home-service-category] img")).toHaveLength(6);
  });

  it("renders every canonical category, actual descriptions, media and selected service links", () => {
    const { container } = render(<HomeServices />);
    expect(container.querySelectorAll("[data-home-service-category]")).toHaveLength(
      SERVICE_CATEGORIES.length,
    );
    for (const category of SERVICE_CATEGORIES) {
      const card = container.querySelector('[data-home-service-category="' + category.id + '"]');
      const services = SERVICES.filter((service) => service.category === category.id);
      expect(card?.textContent).toContain(category.title);
      expect(card?.textContent).toContain(category.description);
      expect(card?.textContent).toContain(services.length + " services");
      expect(decodeURIComponent(card?.querySelector("img")?.getAttribute("src") ?? "")).toContain(
        SERVICE_MEDIA[category.cover].src,
      );
      const links = Array.from(card?.querySelectorAll("a") ?? []);
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        services.slice(0, 3).map((service) => "/services/" + service.slug),
      );
    }
    expect(container.querySelector('a[href="/services"]')).not.toBeNull();
    expect(container.querySelector('a[href="/#contact"]')).not.toBeNull();
  });
});
