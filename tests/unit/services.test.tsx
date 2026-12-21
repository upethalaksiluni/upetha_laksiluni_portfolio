// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import ServicesPage from "@/app/services/page";
import { generateStaticParams, generateMetadata } from "@/app/services/[slug]/page";
import { ServiceDetail } from "@/components/sections/services/ServiceDetail";
import { ServiceCatalogueExplorer } from "@/components/sections/services/ServiceCatalogueExplorer";
import {
  buildEnquiryDraft,
  ServiceEnquiryForm,
} from "@/components/sections/services/ServiceEnquiryForm";
import {
  SERVICES,
  SERVICE_CATEGORIES,
  findService,
  filterServices,
  getServiceEnquiry,
  DEVELOPMENT_APPROACH,
  LEARNING_APPROACH,
  LEGACY_SERVICE_ROUTES,
} from "@/content/services/catalogue";
import { SERVICE_MEDIA } from "@/content/services/media";

afterEach(cleanup);

describe("Professional services", () => {
  it("defines 25 services in the requested six categories", () => {
    expect(SERVICES).toHaveLength(25);
    expect(SERVICE_CATEGORIES).toHaveLength(6);
    expect(
      SERVICE_CATEGORIES.map(
        (category) => SERVICES.filter((service) => service.category === category.id).length,
      ),
    ).toEqual([6, 4, 4, 4, 2, 5]);
  });

  it("uses unique, valid route slugs", () => {
    expect(new Set(SERVICES.map((service) => service.slug)).size).toBe(25);
    for (const service of SERVICES) expect(service.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("renders the complete service directory", () => {
    const { container } = render(<ServicesPage />);
    expect(container.querySelectorAll("[data-service-card]")).toHaveLength(25);
    expect(container.querySelectorAll("[data-service-category]")).toHaveLength(6);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Engineering Solutions. Empowering People. Driving Innovation.",
      }),
    ).toBeTruthy();
  });

  it("generates 25 detail routes and two compatibility routes", () => {
    expect(generateStaticParams()).toHaveLength(27);
    for (const service of SERVICES)
      expect(generateStaticParams()).toContainEqual({ slug: service.slug });
    for (const [old, canonical] of Object.entries(LEGACY_SERVICE_ROUTES)) {
      expect(generateStaticParams()).toContainEqual({ slug: old });
      expect(findService(old)?.slug).toBe(canonical);
    }
  });

  it("does not resolve unknown services or inherited keys", () => {
    expect(findService("unknown-service")).toBeUndefined();
    expect(findService("constructor")).toBeUndefined();
  });

  it("provides individual content, deliverables, audiences, FAQs and scope", () => {
    for (const service of SERVICES) {
      expect(service.summary.length).toBeGreaterThan(10);
      expect(service.overview.length).toBeGreaterThan(10);
      expect(service.capabilities.length).toBeGreaterThan(0);
      expect(service.deliverables.length).toBeGreaterThan(0);
      expect(service.technologies.length).toBeGreaterThan(0);
      expect(service.audience.length).toBeGreaterThan(0);
      expect(service.limitations.length).toBeGreaterThan(0);
      expect(service.faqs.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("defines six working and six learning phases", () => {
    expect(DEVELOPMENT_APPROACH).toHaveLength(6);
    expect(LEARNING_APPROACH).toHaveLength(6);
  });

  it("uses all 23 reviewed illustrations with disclosure for third-party branding", () => {
    const used = new Set(
      SERVICES.flatMap((service) => [
        service.cover.src,
        ...service.gallery.map((image) => image.src),
      ]),
    );
    expect(Object.keys(SERVICE_MEDIA)).toHaveLength(23);
    expect(used.size).toBe(23);
    expect(SERVICE_MEDIA["online-learning-reference"].caption).toContain(
      "Third-party branded reference",
    );
    for (const image of Object.values(SERVICE_MEDIA)) {
      expect(used.has(image.src)).toBe(true);
      expect(image.src).toMatch(/^\/images\/services\/optimized\/[a-z-]+\.jpg$/);
      expect(image.width).toBeGreaterThan(0);
      expect(image.width).toBeLessThanOrEqual(1440);
      expect(image.height).toBeGreaterThan(0);
      expect(image.height).toBeLessThanOrEqual(1100);
      expect(image.alt.length).toBeGreaterThan(10);
      expect(image.caption).toBeTruthy();
    }
  });

  it("filters by category and textual query", () => {
    expect(filterServices("", "education-training")).toHaveLength(5);
    expect(filterServices("weighted overlay analysis").map((item) => item.slug)).toEqual([
      "gis-spatial-analysis",
    ]);
    expect(filterServices("absent-term--09")).toHaveLength(0);
  });

  it("supports interactive search, category filters and reset", () => {
    const { container } = render(<ServiceCatalogueExplorer />);
    fireEvent.click(screen.getByRole("button", { name: /^ICT education$/ }));
    expect(container.querySelectorAll("[data-service-card]")).toHaveLength(5);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "logic gates" } });
    expect(container.querySelectorAll("[data-service-card]")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: /Ordinary Level ICT Tuition/ })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "absent-term--09" } });
    expect(screen.getByText("No matching services")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(container.querySelectorAll("[data-service-card]")).toHaveLength(25);
  });

  it.each(SERVICES)("renders $title with media, enquiry and scope", (service) => {
    const { container } = render(<ServiceDetail service={service} />);
    expect(screen.getByRole("heading", { level: 1, name: service.title })).toBeTruthy();
    expect(container.querySelector("[data-service-enquiry]")).not.toBeNull();
    expect(container.querySelectorAll("details")).toHaveLength(service.faqs.length);
    const cover = container.querySelector("header img");
    expect(cover).not.toBeNull();
    const delivery = new URL(cover?.getAttribute("src") ?? "", "http://127.0.0.1:3000");
    expect(delivery.pathname).toBe("/_next/image");
    expect(delivery.searchParams.get("url")).toBe(service.cover.src);
    expect(Number(delivery.searchParams.get("w"))).toBeGreaterThan(0);
    expect(cover?.getAttribute("srcset")).toBeTruthy();
    expect(container.querySelectorAll("[data-service-gallery] img")).toHaveLength(
      service.gallery.length,
    );
    expect(screen.getByRole("link", { name: "Back to services" }).getAttribute("href")).toBe(
      "/services",
    );
    expect(container.querySelector("#limitations")).not.toBeNull();
  });

  it("shows both O/L grade-specific topic lists", () => {
    const service = findService("ol-ict-tuition");
    expect(service).toBeDefined();
    if (!service) throw new Error("Missing service");
    render(<ServiceDetail service={service} />);
    expect(screen.getByRole("heading", { name: "Grade 10 teaching areas" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Grade 11 teaching areas" })).toBeTruthy();
  });

  it("uses only published project routes", () => {
    const known = new Set([
      "skillbridge-ai",
      "worksphere",
      "professional-portfolio",
      "trello-whatsapp-automation",
      "ai-chat",
    ]);
    for (const service of SERVICES)
      for (const project of service.projects) expect(known.has(project.slug)).toBe(true);
  });

  it("generates service-specific metadata", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "backend-development" }),
    });
    expect(metadata.title).toBe("Backend & API Engineering");
    const learning = await generateMetadata({
      params: Promise.resolve({ slug: "ol-ict-tuition" }),
    });
    expect(learning.title).toContain("Ordinary Level");
  });

  it("provides a real mailto enquiry link", () => {
    expect(getServiceEnquiry("API development").href).toMatch(
      /^mailto:upethalaksiluni@gmail\.com\?subject=/,
    );
  });

  it("encodes a draft without sending or storing information", () => {
    const href = buildEnquiryDraft({
      type: "ICT education / training",
      name: "Example",
      email: "example@example.test",
      phone: "",
      service: "O/L ICT & learning",
      budget: "",
      timeline: "",
      requirements: "Learning goals & notes",
    });
    expect(href).toMatch(/^mailto:upethalaksiluni@gmail\.com\?subject=/);
    expect(decodeURIComponent(href)).toContain("Learning goals & notes");
    expect(decodeURIComponent(href)).toContain("O/L ICT & learning");
  });

  it("prepares a reviewable email draft from the form", () => {
    const { container } = render(<ServiceEnquiryForm />);
    const form = container.querySelector("form");
    if (!form) throw new Error("Missing enquiry form");
    const fields = within(form);
    fireEvent.change(fields.getByLabelText("Full name"), { target: { value: "Example Student" } });
    fireEvent.change(fields.getByLabelText("Email address"), {
      target: { value: "example@example.test" },
    });
    fireEvent.change(fields.getByLabelText("Additional requirements"), {
      target: { value: "ICT revision" },
    });
    fireEvent.submit(form);
    expect(screen.getByRole("link", { name: "Open email draft" }).getAttribute("href")).toContain(
      "ICT%20revision",
    );
  });
});
