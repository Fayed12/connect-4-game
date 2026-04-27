/**
 * ScoreBoard.jsx
 * Displays human wins, AI wins, and draw counts with animated counters.
 * Also shows current turn and move counter.
 */

import styles from "./ScoreBoard.module.css";

/**
 * @param {object}  props
 * @param {number}  props.humanWins
 * @param {number}  props.aiWins
 * @param {number}  props.draws
 * @param {string}  props.currentTurn  - "human" | "ai"
 * @param {number}  props.moveCount
 * @param {boolean} props.gameOver
 * @param {boolean} props.isAiThinking
 */
export default function ScoreBoard({
  humanWins,
  aiWins,
  draws,
  currentTurn,
  moveCount,
  gameOver,
  isAiThinking,
}) {
  return (
    <div className={styles.scoreBoard}>
      {/* ── Score cards ──────────────────────────────────────────────────── */}
      <div className={styles.scores}>
        {/* Human */}
        <div className={`${styles.scoreCard} ${styles.humanCard}`}>
          <span className={styles.playerDot} style={{ background: "#cc0000" }} />
          <div className={styles.scoreInfo}>
            <span className={styles.scoreLabel}>You</span>
            <span className={styles.scoreValue} id="human-score">{humanWins}</span>
          </div>
        </div>

        {/* Draws */}
        <div className={`${styles.scoreCard} ${styles.drawCard}`}>
          <span className={styles.playerDot} style={{ background: "#6b7280" }} />
          <div className={styles.scoreInfo}>
            <span className={styles.scoreLabel}>Draws</span>
            <span className={styles.scoreValue} id="draw-score">{draws}</span>
          </div>
        </div>

        {/* AI */}
        <div className={`${styles.scoreCard} ${styles.aiCard}`}>
          <span className={styles.playerDot} style={{ background: "#e6ac00" }} />
          <div className={styles.scoreInfo}>
            <span className={styles.scoreLabel}>AI</span>
            <span className={styles.scoreValue} id="ai-score">{aiWins}</span>
          </div>
        </div>
      </div>

      {/* ── Turn indicator ───────────────────────────────────────────────── */}
      {!gameOver && (
        <div className={styles.turnRow}>
          <div
            className={`${styles.turnIndicator} ${
              currentTurn === "human" ? styles.humanTurn : styles.aiTurn
            }`}
          >
            {isAiThinking ? (
              <span className={styles.thinking}>
                <span className={styles.thinkingDot} />
                <span className={styles.thinkingDot} />
                <span className={styles.thinkingDot} />
                AI is thinking…
              </span>
            ) : currentTurn === "human" ? (
              <>
                <span className={styles.dot} style={{ background: "#cc0000" }} />
                Your Turn
              </>
            ) : (
              <>
                <span className={styles.dot} style={{ background: "#e6ac00" }} />
                AI's Turn
              </>
            )}
          </div>

          {/* Move counter */}
          <div className={styles.moveCounter} id="move-counter">
            Move <strong>{moveCount}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
