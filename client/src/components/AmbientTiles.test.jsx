import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { AmbientTiles } from "./AmbientTiles.jsx";

describe("AmbientTiles", () => {
  it("est décoratif (masqué aux lecteurs d'écran, non cliquable)", () => {
    const { container } = render(<AmbientTiles />);
    const root = container.firstChild;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root.className).toMatch(/pointer-events-none/);
  });

  it("rend le nombre de tuiles demandé, de façon déterministe", () => {
    const a = render(<AmbientTiles count={6} />);
    const b = render(<AmbientTiles count={6} />);
    expect(a.container.querySelectorAll(".ambient-tile")).toHaveLength(6);
    expect(a.container.innerHTML).toBe(b.container.innerHTML);
  });
});
