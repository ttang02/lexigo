import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Timer } from "./Timer.jsx";

describe("Timer", () => {
  it("renders mm:ss format", () => {
    render(<Timer remainingMs={125_000} totalMs={120_000} />);
    expect(screen.getByText("2:05")).toBeInTheDocument();
  });
  it("renders 0:09 in danger style", () => {
    render(<Timer remainingMs={9_000} totalMs={120_000} />);
    const node = screen.getByText("0:09");
    expect(node.className).toMatch(/danger|red/i);
  });

  it("annonce « Plus que dix secondes » seulement dans les 10 dernières secondes", () => {
    const { rerender } = render(<Timer remainingMs={9_000} totalMs={120_000} />);
    expect(screen.getByText(/plus que dix secondes/i)).toBeInTheDocument();
    rerender(<Timer remainingMs={60_000} totalMs={120_000} />);
    expect(screen.queryByText(/plus que dix secondes/i)).toBeNull();
  });

  it("mode urgent (Bombe) : style danger permanent mais pas d'annonce prématurée", () => {
    render(<Timer remainingMs={60_000} totalMs={60_000} urgent />);
    expect(screen.getByText("1:00").className).toMatch(/danger/);
    expect(screen.queryByText(/plus que dix secondes/i)).toBeNull();
  });
});
