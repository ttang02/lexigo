// Medal tones are fixed (not theme tokens): gold / silver / bronze read the same in both themes.
const MEDAL = [
  { ring: "bg-[#FBBF24] text-[#3B2A00]", label: "1re place" },
  { ring: "bg-[#CBD5E1] text-[#1E293B]", label: "2e place" },
  { ring: "bg-[#D08A4F] text-[#2E1A08]", label: "3e place" },
];

function RankPill({ rank }) {
  const medal = MEDAL[rank - 1];
  if (!medal) return <span className="tabular text-text-muted">{rank}</span>;
  return (
    <span
      title={medal.label}
      className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-display font-bold text-sm tabular ${medal.ring}`}
    >
      {rank}
    </span>
  );
}

// Decorative podium for the top 3 (2nd - 1st - 3rd). The table below stays the
// accessible source of truth, so the podium is hidden from assistive tech.
function Podium({ rows }) {
  const order = [1, 0, 2]; // visual order: silver, gold, bronze
  const height = ["h-20", "h-28", "h-14"];
  return (
    <div aria-hidden="true" className="grid grid-cols-3 gap-2 items-end px-2" data-testid="podium">
      {order.map((idx) => {
        const r = rows[idx];
        return (
          <div key={idx} className="flex flex-col items-center gap-1 min-w-0">
            <span className="text-sm font-medium truncate max-w-full">{r.pseudo}</span>
            <span className="font-display font-bold text-accent tabular">{r.score}</span>
            <div className={`w-full ${height[idx]} rounded-t-xl flex items-start justify-center pt-2 ${MEDAL[idx].ring}`}>
              <span className="font-display font-bold text-xl">{idx + 1}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Leaderboard({ rows, podium = false }) {
  if (rows.length === 0) {
    return <p className="text-text-muted">Aucun score pour le moment.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      {podium && rows.length >= 3 && <Podium rows={rows} />}
      <table className="w-full bg-surface rounded-2xl overflow-hidden">
        <caption className="sr-only">Classement des meilleurs scores</caption>
        <thead>
          <tr className="text-left text-text-muted text-sm">
            <th className="p-3">#</th>
            <th className="p-3">Pseudo</th>
            <th className="p-3 text-right">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.pseudo} className="border-t border-surface-2">
              <td className="p-3"><RankPill rank={i + 1} /></td>
              <td className="p-3 font-medium">{r.pseudo}</td>
              <td className="p-3 text-right font-display font-bold tabular text-accent">{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
