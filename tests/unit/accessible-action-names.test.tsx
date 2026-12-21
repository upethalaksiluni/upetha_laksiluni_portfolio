// @vitest-environment jsdom

import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import AboutSection from "@/components/sections/about/AboutSection";
import { SkillsCatalogue } from "@/components/sections/skills/SkillsCatalogue";
import { ABOUT_CONTENT } from "@/content/about";
import { AnimationContext } from "@/components/providers/AnimationProvider";
import HomeHighlights from "@/components/sections/home/HomeHighlights";
import { ResumeCatalogue } from "@/components/sections/resume/ResumeCatalogue";
import { SkillsCategoryCard } from "@/components/sections/skills/SkillsCategoryCard";
import { ProjectCaseStudyNavigation } from "@/components/sections/projects/ProjectCaseStudyNavigation";
import { PROJECTS } from "@/content/projects";
import { PROFESSIONAL_SKILLS } from "@/content/skills";
import { getResumeDocuments } from "@/lib/resumes/resumes.server";
import {
  getProjectCategory,
  getProjectNavigation,
  getPublicProjects,
} from "@/lib/projects/project-utils";
import { getPublicSkills, groupSkillsByCategory } from "@/lib/skills/skill-utils";

afterEach(cleanup);

// Match genuine text-derived names across inline and block layout differences.
// Preserve every visible token in order, but allow DOM whitespace differences.
function contentName(parts: readonly string[]) {
  const escaped = parts
    .flatMap((part) => part.trim().split(/\s+/))
    .filter(Boolean)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp("^" + escaped.join("\\s*") + "$");
}

describe("Visible label and accessible action name", () => {
  it("starts each home project and research action with its complete visible label", () => {
    const { container } = render(
      <AnimationContext.Provider
        value={{
          preference: "disabled",
          shouldReduceMotion: true,
          animationsEnabled: false,
          setPreference: () => {},
        }}
      >
        <HomeHighlights />
      </AnimationContext.Provider>,
    );
    const groups = [
      ["[data-home-project]", "View project"],
      ["[data-home-research]", "Explore research"],
    ] as const;
    for (const [selector, label] of groups) {
      const cards = Array.from(container.querySelectorAll<HTMLElement>(selector));
      expect(cards).toHaveLength(3);
      for (const card of cards) {
        const title = within(card).getByRole("heading", { level: 3 }).textContent?.trim();
        expect(title).toBeTruthy();
        const link = within(card).getByRole("link", { name: label + ": " + title });
        expect(link.textContent?.trim()).toBe(label);
        expect(link.getAttribute("href")).toMatch(/^\/(projects|research)\//);
      }
    }
  });

  it("retains complete visible PDF labels, role context, and delivery semantics for all 19 CVs", () => {
    const documents = getResumeDocuments();
    expect(documents).toHaveLength(19);
    const { container } = render(<ResumeCatalogue documents={documents} />);
    const cards = Array.from(container.querySelectorAll<HTMLElement>("[data-resume-document]"));
    expect(cards).toHaveLength(19);
    for (const document of documents) {
      const card = cards.find((item) => item.dataset.resumeDocument === document.filename);
      if (!card) throw new Error("Resume card missing: " + document.filename);
      const title = document.role ?? "General CV";
      const download = within(card).getByRole("link", { name: "Download PDF: " + title });
      const preview = within(card).getByRole("link", {
        name: "Preview PDF: " + title + " (opens in a new tab)",
      });
      expect(download.textContent?.trim()).toBe("Download PDF");
      expect(preview.textContent?.trim()).toBe("Preview PDF");
      expect(download.getAttribute("href")).toBe(document.href);
      expect(download.getAttribute("download")).toBe(document.filename);
      expect(preview.getAttribute("href")).toBe(document.href);
      expect(preview.getAttribute("target")).toBe("_blank");
      expect(preview.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it.each(["grid", "list"] as const)(
    "uses native visible category names in the %s view",
    (view) => {
      const groups = groupSkillsByCategory(getPublicSkills(PROFESSIONAL_SKILLS));
      expect(groups.length).toBeGreaterThan(0);
      for (const group of groups) {
        const onSelect = vi.fn();
        const { getByRole, unmount } = render(
          <SkillsCategoryCard group={group} index={0} view={view} onSelect={onSelect} />,
        );
        const button = getByRole("button", {
          name: contentName([
            group.category.name,
            `${group.count} ${group.count === 1 ? "skill" : "skills"}`,
            group.category.description,
          ]),
        });
        expect(button.hasAttribute("aria-label")).toBe(false);
        expect(button.hasAttribute("aria-labelledby")).toBe(false);
        fireEvent.click(button);
        expect(onSelect).toHaveBeenCalledTimes(1);
        expect(onSelect).toHaveBeenCalledWith(group.category.id);
        unmount();
      }
    },
  );

  it("handles a one-skill category label without plural mismatch", () => {
    const group = groupSkillsByCategory(getPublicSkills(PROFESSIONAL_SKILLS))[0];
    if (!group) throw new Error("Skills category fixture not found");
    const single = { ...group, count: 1, skills: group.skills.slice(0, 1) };
    const { getByRole } = render(
      <SkillsCategoryCard group={single} index={0} view="grid" onSelect={vi.fn()} />,
    );
    expect(
      getByRole("button", {
        name: contentName([group.category.name, "1 skill", group.category.description]),
      }),
    ).toBeTruthy();
  });

  it("uses native adjacent names and preserves all public project navigation destinations", () => {
    const projects = getPublicProjects(PROJECTS);
    let checked = 0;
    for (const project of projects) {
      const { container, unmount } = render(<ProjectCaseStudyNavigation project={project} />);
      const navigation = getProjectNavigation(PROJECTS, project.id);
      const nav = container.querySelector<HTMLElement>("[data-project-adjacent-navigation]");
      for (const direction of ["previous", "next"] as const) {
        const adjacent = navigation[direction];
        if (!adjacent) continue;
        if (!nav) throw new Error("Adjacent navigation missing");
        const category = getProjectCategory(adjacent.category);
        const label = direction === "previous" ? "Previous project" : "Next project";
        const link = within(nav).getByRole("link", {
          name: contentName([label, adjacent.title, ...(category ? [category.name] : [])]),
        });
        expect(link.hasAttribute("aria-label")).toBe(false);
        expect(link.hasAttribute("aria-labelledby")).toBe(false);
        expect(link.getAttribute("href")).toBe("/projects/" + adjacent.slug);
        expect(link.getAttribute("data-project-navigation-link")).toBe(direction);
        checked++;
      }
      unmount();
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("renders native definition list groups for all six professional facts", () => {
    const { container } = render(<AboutSection variant="full" />);
    const list = container.querySelector("dl");
    if (!list) throw new Error("Professional facts definition list missing");
    const groups = Array.from(list.children);
    expect(groups).toHaveLength(ABOUT_CONTENT.profileFacts.length);
    expect(groups).toHaveLength(6);
    for (const [index, group] of groups.entries()) {
      const fact = ABOUT_CONTENT.profileFacts[index];
      if (!fact) throw new Error("Missing fact fixture");
      expect(group.tagName).toBe("DIV");
      expect(Array.from(group.children, (child) => child.tagName)).toEqual(["DT", "DD"]);
      expect(group.children[0]?.textContent?.trim()).toBe(fact.label);
      expect(group.children[1]?.textContent?.trim()).toBe(fact.value);
      expect(group.querySelector("dt > span[aria-hidden='true'] svg")).not.toBeNull();
    }
    expect(list.querySelectorAll("dt")).toHaveLength(6);
    expect(list.querySelectorAll("dd")).toHaveLength(6);
  });

  it("exposes the skills metrics as an explicitly named semantic group", () => {
    const { getByRole } = render(<SkillsCatalogue skills={PROFESSIONAL_SKILLS} />);
    const group = getByRole("group", { name: "Catalogue statistics" });
    expect(within(group).getByText("Categories")).toBeTruthy();
    expect(within(group).getByText("Total skills")).toBeTruthy();
  });
});
