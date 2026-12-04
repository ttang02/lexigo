import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("../api.js", () => ({
  submitScore: vi.fn(),
  fetchLeaderboard: vi.fn().mockResolvedValue([]),
  fetchSolution: vi.fn(),
}));

import { fetchSolution } from "../api.js";
import { End } from "./End.jsx";

describe("End — mode entraînement (allowSubmit=false)", () => {
  beforeEach(() => {
    fetchSolution.mockReset();
    fetchSolution.mockResolvedValue({
      solutions: [
        { word: "CHAT", score: 30 },
        { word: "CHATEAU", score: 120 },
        { word: "ART", score: 8 },
      ],
    });
  });

  function renderTraining() {
    return render(
      <End
        total={30}
        gridId="g1"
        mode="training"
        words={[{ word: "CHAT", score: 30 }]}
        allowSubmit={false}
        onRestart={() => {}}
        onMenu={() => {}}
        onRobotReplay={() => {}}
      />
    );
  }

  it("n'affiche ni formulaire de pseudo ni bouton de partage, mais le score", () => {
    renderTraining();
    expect(screen.queryByLabelText(/pseudo/i)).toBeNull();
    expect(screen.queryByText(/partager/i)).toBeNull();
    expect(screen.getByText("30")).toBeInTheDocument();
    expect(screen.getByText(/score non classé/i)).toBeInTheDocument();
  });

  it("révèle les mots manqués, les plus rentables d'abord", async () => {
    renderTraining();
    await waitFor(() => expect(screen.getByText(/CHATEAU/)).toBeInTheDocument());
    expect(screen.getByText(/ART/)).toBeInTheDocument();
    // CHAT a été trouvé : il n'apparaît pas dans les mots manqués
    const missed = screen.getByText(/mots manqués/i).parentElement;
    expect(missed.textContent).not.toMatch(/CHAT\b(?!EAU)/);
    expect(fetchSolution).toHaveBeenCalledWith("g1");
  });

  it("n'affiche pas le récap d'entraînement en 1v1 (allowSubmit=false, mode normal)", () => {
    render(
      <End total={30} gridId="g1" words={[]} allowSubmit={false} onRestart={() => {}} onMenu={() => {}} />
    );
    expect(screen.queryByText(/score non classé/i)).toBeNull();
    expect(fetchSolution).not.toHaveBeenCalled();
  });

  it("propose de rejouer et de voir le robot", () => {
    renderTraining();
    expect(screen.getByRole("button", { name: /nouvelle partie/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /solution du robot/i })).toBeInTheDocument();
  });
});

describe("End — mode mot le plus long", () => {
  beforeEach(() => {
    fetchSolution.mockReset();
    fetchSolution.mockResolvedValue({
      solutions: [
        { word: "CHAT", score: 30 },
        { word: "CHATEAU", score: 120 },
        { word: "ART", score: 8 },
      ],
    });
  });

  function renderLongest(words) {
    return render(
      <End total={30} gridId="g1" mode="longest" words={words} allowSubmit={false} onRestart={() => {}} onMenu={() => {}} />
    );
  }

  it("compare ton plus long mot au plus long possible", async () => {
    renderLongest([{ word: "CHAT", score: 30 }, { word: "ART", score: 8 }]);
    expect(screen.queryByLabelText(/pseudo/i)).toBeNull();
    expect(screen.getByText("CHAT")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("CHATEAU")).toBeInTheDocument());
    expect(screen.getByText(/7 lettres/)).toBeInTheDocument();
    expect(screen.queryByText(/parfait/i)).toBeNull();
  });

  it("félicite quand le plus long mot est trouvé", async () => {
    renderLongest([{ word: "CHATEAU", score: 120 }]);
    await waitFor(() => expect(screen.getByText(/parfait/i)).toBeInTheDocument());
  });

  it("gère l'absence de mot trouvé", () => {
    renderLongest([]);
    expect(screen.getByText("aucun")).toBeInTheDocument();
  });
});

describe("End — attente des solutions", () => {
  it("affiche « Calcul des solutions… » puis le retire quand elles arrivent", async () => {
    let resolve;
    fetchSolution.mockReset();
    fetchSolution.mockReturnValue(new Promise((r) => { resolve = r; }));
    render(
      <End total={30} gridId="g1" mode="training" words={[{ word: "CHAT", score: 30 }]} allowSubmit={false} onRestart={() => {}} onMenu={() => {}} />
    );
    expect(screen.getByRole("status")).toHaveTextContent(/calcul des solutions/i);
    resolve({ solutions: [{ word: "CHAT", score: 30 }, { word: "CHATEAU", score: 120 }] });
    await waitFor(() => expect(screen.getByText(/CHATEAU/)).toBeInTheDocument());
    expect(screen.queryByText(/calcul des solutions/i)).toBeNull();
  });

  it("retire le message si le calcul échoue", async () => {
    fetchSolution.mockReset();
    fetchSolution.mockRejectedValue(new Error("boom"));
    render(
      <End total={30} gridId="g1" mode="training" words={[]} allowSubmit={false} onRestart={() => {}} onMenu={() => {}} />
    );
    await waitFor(() => expect(screen.queryByText(/calcul des solutions/i)).toBeNull());
  });

  it("l'affiche aussi en mode mot le plus long", async () => {
    fetchSolution.mockReset();
    fetchSolution.mockReturnValue(new Promise(() => {}));
    render(
      <End total={5} gridId="g1" mode="longest" words={[{ word: "MAIS", score: 5 }]} allowSubmit={false} onRestart={() => {}} onMenu={() => {}} />
    );
    expect(screen.getByRole("status")).toHaveTextContent(/calcul des solutions/i);
  });
});
