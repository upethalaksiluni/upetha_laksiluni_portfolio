// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CAROUSEL_INTERVAL } from "@/components/ui/CarouselPlayback";
import { EducationCarousel } from "@/components/ui/EducationCarousel";

const items = Array.from({ length: 5 }, (_, index) => ({
  id: String(index + 1),
  content: <article>Qualification {index + 1}</article>,
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  document.documentElement.setAttribute("data-motion", "full");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-motion");
});

describe("Accessible education carousel", () => {
  it("shows two records and cycles through the final partial slide", () => {
    const { container } = render(<EducationCarousel items={items} />);
    expect(container.querySelectorAll("[data-education-learning]")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Qualification 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(container.querySelectorAll("[data-education-learning]")).toHaveLength(1);
    expect(screen.getByText("Qualification 5")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Qualification 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(screen.getByText("Qualification 5")).toBeTruthy();
  });

  it("advances slowly and stops after the explicit pause action", () => {
    render(<EducationCarousel items={items} />);
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL - 1));
    expect(screen.getByText("Qualification 1")).toBeTruthy();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText("Qualification 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pause autoplay" }));
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL * 2));
    expect(screen.getByText("Qualification 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Play autoplay" }));
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL));
    expect(screen.getByText("Qualification 5")).toBeTruthy();
  });

  it("does not rotate while keyboard focus is within the carousel", () => {
    const { container } = render(<EducationCarousel items={items} />);
    const control = screen.getByRole("button", { name: "Next page" });
    fireEvent.focus(control);
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL * 2));
    expect(screen.getByText("Qualification 1")).toBeTruthy();
    fireEvent.blur(control, { relatedTarget: container });
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL));
    expect(screen.getByText("Qualification 3")).toBeTruthy();
  });

  it("keeps manual navigation available when motion is disabled", () => {
    document.documentElement.setAttribute("data-motion", "disabled");
    render(<EducationCarousel items={items} />);
    expect(screen.queryByRole("button", { name: "Pause autoplay" })).toBeNull();
    act(() => vi.advanceTimersByTime(CAROUSEL_INTERVAL * 2));
    expect(screen.getByText("Qualification 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Qualification 3")).toBeTruthy();
  });
});
