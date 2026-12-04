// Mode icons: one visual family (24px grid, 2px round strokes, currentColor).
// Decorative by default (aria-hidden): the button label carries the meaning.

function Icon({ children, size = 22, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

/** Classic 2-minute game: stopwatch. */
export function ClockIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5v3.5" />
    </Icon>
  );
}

/** Bomb mode: round bomb with a lit fuse. */
export function BombIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="10.5" cy="14" r="7" />
      <path d="M15.5 9l2.5-2.5M18 6.5l1-1M19.5 3v1.5M21.5 5h-1.5M17 4l-1-1" />
      <path d="M7 12a4 4 0 0 1 2.5-2" />
    </Icon>
  );
}

/** Daily challenge: calendar with a star-less check mark. */
export function CalendarIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
    </Icon>
  );
}

/** 1v1: two crossed swords. */
export function SwordsIcon(props) {
  return (
    <Icon {...props}>
      <path d="M20.5 3.5L10.5 13.5M8 12l4 4M10 14.5L5.5 19" />
      <path d="M3.5 3.5l10 10M16 12l-4 4M14 14.5l4.5 4.5" />
      <circle cx="4.6" cy="20" r="0.9" />
      <circle cx="19.4" cy="20" r="0.9" />
    </Icon>
  );
}

/** Leaderboard: podium. */
export function TrophyIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3 20.5h18M4.5 20.5V14h5v6.5M9.5 20.5V8.5h5v12M14.5 20.5V12h5v8.5" />
      <path d="M12 3.2l.8 1.6 1.7.25-1.25 1.2.3 1.7L12 7.1l-1.55.85.3-1.7L9.5 5.05l1.7-.25z" />
    </Icon>
  );
}

/** Robot: used for the replay. */
export function RobotIcon(props) {
  return (
    <Icon {...props}>
      <rect x="4.5" y="8" width="15" height="11" rx="3" />
      <path d="M12 8V4.5M10 4.5h4M9 13h.01M15 13h.01M9.5 16.5h5M2.5 12.5v3M21.5 12.5v3" />
    </Icon>
  );
}

/** Training: a target. */
// Règle graduée : mode « Mot le plus long ».
export function RulerIcon(props) {
  return (
    <Icon {...props}>
      <path d="M3.5 16.5l13-13 4 4-13 13z" />
      <path d="M7 13l2 2M10 10l2 2M13 7l2 2" />
    </Icon>
  );
}

export function TargetIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </Icon>
  );
}
