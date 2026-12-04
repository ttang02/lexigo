import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js";
import { LexigoLogo } from "../components/RuzzleLogo.jsx";
import { ClockIcon, BombIcon, CalendarIcon, SwordsIcon, TrophyIcon, TargetIcon, RulerIcon } from "../components/ModeIcons.jsx";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
};

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

// Secondary modes: one card each, tinted by its own colour.
const MODE_CARD = {
  bombe: "text-danger border-danger/40 hover:bg-danger/10",
  daily: "text-accent border-accent/40 hover:bg-accent/10",
  multi: "text-primary border-primary/40 hover:bg-primary/10",
};

function ModeCard({ variants, tone, icon, title, hint, onClick }) {
  return (
    <motion.button
      type="button"
      variants={variants}
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1.5 min-h-[104px] px-2 py-3 rounded-2xl border-2 bg-surface/60 backdrop-blur-sm transition-colors ${MODE_CARD[tone]} ${FOCUS}`}
    >
      {icon}
      <span className="font-display font-bold text-sm leading-tight text-text-base">{title}</span>
      <span className="text-[11px] leading-tight text-text-muted">{hint}</span>
    </motion.button>
  );
}

export function Menu({ onPlay, onLeaderboard, onPlayBombe, onPlayDaily, onPlayMulti, onPlayTraining, onPlayLongest }) {
  const reduced = usePrefersReducedMotion();
  const v = reduced ? undefined : item;
  return (
    <motion.section
      className="flex flex-col items-center gap-6 max-w-md mx-auto w-full"
      variants={reduced ? undefined : container}
      initial={reduced ? false : "hidden"}
      animate="visible"
    >
      <motion.div variants={v}>
        <LexigoLogo />
      </motion.div>
      <motion.p variants={v} className="text-text-muted text-center -mt-2">
        <span className="block text-xs tracking-widest uppercase mb-1">Jeu de mots · FR</span>
        Trouve un maximum de mots en 2 minutes.
      </motion.p>

      <motion.button
        type="button"
        variants={v}
        onClick={onPlay}
        className={`w-full flex items-center justify-center gap-3 bg-primary text-bg font-display font-bold px-8 py-4 rounded-2xl text-xl shadow-[0_8px_24px_-8px_rgb(var(--c-primary)/0.8)] hover:brightness-110 active:translate-y-px transition ${FOCUS}`}
      >
        <ClockIcon size={26} />
        Jouer — 2 min
      </motion.button>

      <div className="grid grid-cols-3 gap-3 w-full" role="group" aria-label="Autres modes de jeu">
        <ModeCard variants={v} tone="bombe" onClick={onPlayBombe} icon={<BombIcon size={28} />} title="Mode Bombe" hint="60 secondes" />
        <ModeCard variants={v} tone="daily" onClick={onPlayDaily} icon={<CalendarIcon size={28} />} title="Défi du jour" hint="Même grille pour tous" />
        <ModeCard variants={v} tone="multi" onClick={onPlayMulti} icon={<SwordsIcon size={28} />} title="1v1" hint="Défie un ami" />
      </div>

      <motion.div variants={v} className="flex flex-wrap items-center justify-center gap-3">
        {onPlayTraining && (
          <button
            type="button"
            onClick={onPlayTraining}
            className={`flex items-center gap-2 text-text-muted px-5 py-2.5 rounded-xl border border-surface-2 hover:border-primary/40 hover:text-text-base transition-colors duration-150 ${FOCUS}`}
          >
            <TargetIcon size={18} />
            Entraînement
          </button>
        )}
        {onPlayLongest && (
          <button
            type="button"
            onClick={onPlayLongest}
            className={`flex items-center gap-2 text-text-muted px-5 py-2.5 rounded-xl border border-surface-2 hover:border-primary/40 hover:text-text-base transition-colors duration-150 ${FOCUS}`}
          >
            <RulerIcon size={18} />
            Mot le plus long
          </button>
        )}
        <button
          type="button"
          onClick={onLeaderboard}
          className={`flex items-center gap-2 text-text-muted px-5 py-2.5 rounded-xl border border-surface-2 hover:border-primary/40 hover:text-text-base transition-colors duration-150 ${FOCUS}`}
        >
          <TrophyIcon size={18} />
          Voir le classement
        </button>
      </motion.div>
    </motion.section>
  );
}
