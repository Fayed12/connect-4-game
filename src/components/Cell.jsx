/**
 * Cell.jsx
 * A single cell on the Connect Four board.
 * Renders an empty hole or a colored chip with drop animation.
 * Highlights winning cells with a glowing ring.
 */

import styles from "./Cell.module.css";
import { PLAYER, AI } from "../utils/gameLogic";

/**
 * @param {object}  props
 * @param {string|null} props.value     - null | "human" | "ai"
 * @param {boolean}     props.isWinning - whether this cell is part of the winning combo
 * @param {boolean}     props.isNew     - triggers drop animation on latest placed piece
 */
export default function Cell({ value, isWinning, isNew }) {
  let chipClass = styles.empty;
  if (value === PLAYER) chipClass = styles.human;
  if (value === AI) chipClass = styles.ai;
  if (isWinning) chipClass += ` ${styles.winning}`;

  return (
    <div className={styles.cell}>
      <div
        className={`${styles.chip} ${chipClass} ${isNew ? styles.dropping : ""}`}
        aria-label={
          value === PLAYER ? "Human piece" : value === AI ? "AI piece" : "Empty"
        }
      />
    </div>
  );
}
