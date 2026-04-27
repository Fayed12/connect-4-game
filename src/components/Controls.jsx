/**
 * Controls.jsx
 * Restart Game, New Round, Sound Toggle, and Dark/Light Mode Toggle buttons.
 */

import styles from "./Controls.module.css";

/**
 * @param {object}   props
 * @param {function} props.onRestart      - resets game + score
 * @param {function} props.onNewRound     - resets board, keeps score
 * @param {boolean}  props.soundEnabled
 * @param {function} props.onToggleSound
 * @param {string}   props.theme          - "light" | "dark"
 * @param {function} props.onToggleTheme
 * @param {boolean}  props.disabled       - disables during AI thinking
 */
export default function Controls({
  onRestart,
  onNewRound,
  soundEnabled,
  onToggleSound,
  theme,
  onToggleTheme,
  disabled,
}) {
  const isDark = theme === "dark";

  return (
    <div className={styles.controls}>
      {/* New Round */}
      <button
        id="new-round-btn"
        className={`${styles.btn} ${styles.roundBtn}`}
        onClick={onNewRound}
        disabled={disabled}
        title="New Round — keeps score"
      >
        <span className={styles.icon}>↺</span>
        New Round
      </button>

      {/* Restart Game */}
      <button
        id="restart-btn"
        className={`${styles.btn} ${styles.restartBtn}`}
        onClick={onRestart}
        disabled={disabled}
        title="Restart — resets everything"
      >
        <span className={styles.icon}>⟳</span>
        Restart
      </button>

      {/* Sound Toggle */}
      <button
        id="sound-toggle-btn"
        className={`${styles.btn} ${styles.soundBtn} ${
          soundEnabled ? styles.soundOn : styles.soundOff
        }`}
        onClick={onToggleSound}
        title={soundEnabled ? "Mute sounds" : "Enable sounds"}
        aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"}
      >
        {soundEnabled ? "🔊" : "🔇"}
      </button>

      {/* Theme Toggle */}
      <button
        id="theme-toggle-btn"
        className={`${styles.btn} ${styles.themeBtn}`}
        onClick={onToggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? "☀️" : "🌙"}
      </button>
    </div>
  );
}
