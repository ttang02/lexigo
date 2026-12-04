import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { HelpModal } from "./HelpModal.jsx";

const source = readFileSync(resolve(__dirname, "HelpModal.jsx"), "utf-8");
const images = [...source.matchAll(/img: "(\/help\/[^"]+)"/g)].map((m) => m[1]);

describe("HelpModal", () => {
  it("référence onze figures, toutes différentes", () => {
    expect(images).toHaveLength(11);
    expect(new Set(images).size).toBe(11);
  });

  it.each(images)("%s existe dans public/ et est un SVG valide", (src) => {
    const file = resolve(__dirname, "../../public", "." + src);
    expect(existsSync(file)).toBe(true);
    const svg = readFileSync(file, "utf-8");
    expect(svg).toMatch(/^<svg[^>]+viewBox="0 0 800 450"/);
    expect(svg).toMatch(/<title>.+<\/title>/);
  });

  it("affiche la première figure avec un texte alternatif", () => {
    render(<HelpModal open onClose={() => {}} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "/help/01-tracer.svg");
    expect(img.getAttribute("alt")).toMatch(/lettres voisines/i);
  });
});
