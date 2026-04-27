/**
 * Board.jsx
 * Renders the 4x4 Connect Four grid.
 * Each column has a clickable drop-zone arrow button at the bottom.
 * Hover highlights the column the player is targeting.
 */

import { useState } from "react";
import Cell from "./Cell";
import styles from "./Board.module.css";
import { ROWS, COLS, PLAYER } from "../utils/gameLogic";

/**
 * @param {object}   props
 * @param {Array[][]} props.board         - 2D array of current board state
 * @param {function}  props.onColumnClick - callback with column index
 * @param {boolean}   props.disabled      - disables interaction (AI thinking / game over)
 * @param {Array}     props.winningCells  - [{row, col}] array to highlight
 * @param {{row:number,col:number}|null} props.lastMove - coordinates of last placed piece
 */
export default function Board({ board, onColumnClick, disabled, winningCells, lastMove }) {
  const [hoveredCol, setHoveredCol] = useState(null);

  /**
   * Check if a specific cell is part of the winning combo.
   */
  const isWinningCell = (row, col) =>
    winningCells.some((c) => c.row === row && c.col === col);

  /**
   * Check if a cell is the most recently placed piece (triggers drop animation).
   */
  const isLastMove = (row, col) =>
    lastMove && lastMove.row === row && lastMove.col === col;

  return (
    <div className={styles.boardWrapper}>
      {/* ── Board grid ─────────────────────────────────────────────────── */}
      <div className={styles.board} role="grid" aria-label="Connect Four board">
        {board.map((row, rIdx) =>
          row.map((cell, cIdx) => (
            <div
              key={`${rIdx}-${cIdx}`}
              role="gridcell"
              className={`${styles.cellWrapper} ${
                hoveredCol === cIdx && !disabled ? styles.colHighlight : ""
              }`}
              onMouseEnter={() => !disabled && setHoveredCol(cIdx)}
              onMouseLeave={() => setHoveredCol(null)}
              onClick={() => !disabled && onColumnClick(cIdx)}
              style={{ cursor: disabled ? "not-allowed" : "pointer" }}
              aria-label={`Row ${rIdx + 1}, Column ${cIdx + 1}`}
            >
              <Cell
                value={cell}
                isWinning={isWinningCell(rIdx, cIdx)}
                isNew={isLastMove(rIdx, cIdx)}
              />
            </div>
          ))
        )}
      </div>

      {/* ── Column drop buttons (below the board) ───────────────────────── */}
      <div className={styles.dropButtons}>
        {Array.from({ length: COLS }, (_, cIdx) => (
          <button
            key={cIdx}
            id={`drop-col-${cIdx}`}
            className={`${styles.dropBtn} ${
              hoveredCol === cIdx && !disabled ? styles.dropBtnActive : ""
            }`}
            onClick={() => !disabled && onColumnClick(cIdx)}
            onMouseEnter={() => !disabled && setHoveredCol(cIdx)}
            onMouseLeave={() => setHoveredCol(null)}
            disabled={disabled}
            aria-label={`Drop piece in column ${cIdx + 1}`}
            title={`Column ${cIdx + 1}`}
          >
            <span className={styles.arrow}>▼</span>
          </button>
        ))}
      </div>
    </div>
  );
}
