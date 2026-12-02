import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Leaderboard } from "./Leaderboard.jsx";

const rows = [
  { pseudo: "a", score: 100 },
  { pseudo: "b", score: 50 },
  { pseudo: "c", score: 30 },
  { pseudo: "d", score: 10 },
];

describe("Leaderboard", () => {
  it("renders rows in given order", () => {
    render(<Leaderboard rows={rows.slice(0, 2)} />);
    const tds = screen.getAllByRole("cell");
    expect(tds[1]).toHaveTextContent("a");
    expect(tds[2]).toHaveTextContent("100");
  });

  it("shows empty state when no rows", () => {
    render(<Leaderboard rows={[]} />);
    expect(screen.getByText(/aucun score/i)).toBeInTheDocument();
  });

  it("affiche le rang de chaque ligne, avec une médaille pour le top 3", () => {
    render(<Leaderboard rows={rows} />);
    const cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("1");
    expect(cells[0].querySelector("[title='1re place']")).not.toBeNull();
    expect(cells[9]).toHaveTextContent("4"); // 4e ligne, 1re colonne
    expect(cells[9].querySelector("[title]")).toBeNull();
  });

  it("n'affiche le podium que sur demande et avec au moins 3 lignes", () => {
    const { rerender } = render(<Leaderboard rows={rows} />);
    expect(screen.queryByTestId("podium")).toBeNull();
    rerender(<Leaderboard rows={rows} podium />);
    expect(screen.getByTestId("podium")).toHaveAttribute("aria-hidden", "true");
    rerender(<Leaderboard rows={rows.slice(0, 2)} podium />);
    expect(screen.queryByTestId("podium")).toBeNull();
  });
});
