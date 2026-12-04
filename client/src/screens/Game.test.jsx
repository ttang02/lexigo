import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("../api.js", () => ({
  fetchGrid: vi.fn(),
  fetchDailyGrid: vi.fn(),
  validateWord: vi.fn(),
  fetchBots: vi.fn(),
  fetchHint: vi.fn(),
  pushRoomScore: vi.fn(),
}));
vi.mock("../utils/sound.js", () => ({ playClick: vi.fn(), playValid: vi.fn(), playError: vi.fn() }));

import { fetchGrid, fetchBots } from "../api.js";
import { Game } from "./Game.jsx";

const GRID = {
  gridId: "g1",
  cells: Array.from({ length: 16 }, (_, i) => ({ letter: "ABCDEFGHIJKLMNOP"[i], bonus: null })),
};

describe("Game — mode mot le plus long", () => {
  beforeEach(() => {
    fetchGrid.mockReset().mockResolvedValue(GRID);
    fetchBots.mockReset().mockResolvedValue({ bots: [{ name: "Robot", timeline: [] }] });
  });

  it("affiche le badge sur une ligne et ne charge ni n'affiche les robots", async () => {
    render(<Game mode="longest" onEnd={() => {}} onMenu={() => {}} />);
    const badge = await screen.findByText("Mot le plus long");
    expect(badge.className).toContain("whitespace-nowrap");
    // le badge ne doit pas écraser le bouton retour
    expect(screen.getByRole("button", { name: /quitter la partie/i }).className).toContain("shrink-0");
    await waitFor(() => expect(fetchGrid).toHaveBeenCalled());
    expect(fetchBots).not.toHaveBeenCalled();
    expect(screen.queryByText(/adversaires/i)).toBeNull();
  });

  it("garde les robots dans le mode normal", async () => {
    render(<Game mode="normal" onEnd={() => {}} onMenu={() => {}} />);
    await waitFor(() => expect(fetchBots).toHaveBeenCalledWith("g1"));
    expect(screen.queryByText("Mot le plus long")).toBeNull();
  });
});
