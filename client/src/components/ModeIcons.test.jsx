import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ClockIcon, BombIcon, CalendarIcon, SwordsIcon, TrophyIcon, RobotIcon, TargetIcon, RulerIcon } from "./ModeIcons.jsx";

describe("ModeIcons", () => {
  it.each([
    ["ClockIcon", ClockIcon], ["BombIcon", BombIcon], ["CalendarIcon", CalendarIcon],
    ["SwordsIcon", SwordsIcon], ["TrophyIcon", TrophyIcon], ["RobotIcon", RobotIcon], ["TargetIcon", TargetIcon], ["RulerIcon", RulerIcon],
  ])("%s est décoratif et suit currentColor", (_n, Cmp) => {
    const { container } = render(<Cmp />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("stroke", "currentColor");
  });

  it("accepte une taille", () => {
    const { container } = render(<BombIcon size={40} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "40");
  });
});
