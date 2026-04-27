/**
 * minimax.js
 * Mini-Max algorithm (depth = 3) with heuristic evaluation for the AI.
 *
 * Evaluation scores:
 *   AI Win   = +100
 *   Human Win = -100
 *   Draw      =   0
 *   Depth limit: heuristic scoring based on center control,
 *                connected pieces, and blocking opponent.
 */

import {
  PLAYER,
  AI,
  EMPTY,
  ROWS,
  COLS,
  cloneBoard,
  checkWinner,
  checkDraw,
  getValidMoves,
  dropPiece,
} from "./gameLogic";

// ─── Heuristic helpers ─────────────────────────────────────────────────────

/**
 * Scores a "window" (array of 4 cells) from the AI's perspective.
 * Rewards AI connections and punishes human connections.
 * @param {Array} window - 4-element array of cell values
 * @returns {number} heuristic score
 */
function scoreWindow(window) {
  const aiCount = window.filter((c) => c === AI).length;
  const playerCount = window.filter((c) => c === PLAYER).length;
  const emptyCount = window.filter((c) => c === EMPTY).length;

  let score = 0;

  // Pure AI windows
  if (aiCount === 4) score += 100;
  else if (aiCount === 3 && emptyCount === 1) score += 10;
  else if (aiCount === 2 && emptyCount === 2) score += 3;

  // Block human threat (negative score to prioritize blocking)
  if (playerCount === 3 && emptyCount === 1) score -= 8;
  if (playerCount === 2 && emptyCount === 2) score -= 2;

  return score;
}

/**
 * Computes a static heuristic score for the board from the AI's perspective.
 * Evaluates:
 *  1. Center column control (most valuable position on a 4x4 board)
 *  2. All horizontal, vertical, diagonal windows of size 4
 * @param {Array[][]} board
 * @returns {number} total heuristic score
 */
function scoreBoard(board) {
  let score = 0;

  // ── Center column preference ──────────────────────────────────────────
  // On a 4x4 board, columns 1 and 2 are the two center columns (0-indexed)
  const centerCols = [1, 2];
  centerCols.forEach((col) => {
    for (let r = 0; r < ROWS; r++) {
      if (board[r][col] === AI) score += 2;
    }
  });

  // ── Horizontal windows ────────────────────────────────────────────────
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]];
      score += scoreWindow(window);
    }
  }

  // ── Vertical windows ──────────────────────────────────────────────────
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      const window = [board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]];
      score += scoreWindow(window);
    }
  }

  // ── Diagonal ↘ windows ────────────────────────────────────────────────
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [
        board[r][c],
        board[r + 1][c + 1],
        board[r + 2][c + 2],
        board[r + 3][c + 3],
      ];
      score += scoreWindow(window);
    }
  }

  // ── Diagonal ↙ windows ────────────────────────────────────────────────
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = COLS - 1; c >= 3; c--) {
      const window = [
        board[r][c],
        board[r + 1][c - 1],
        board[r + 2][c - 2],
        board[r + 3][c - 3],
      ];
      score += scoreWindow(window);
    }
  }

  return score;
}

// ─── Mini-Max core ─────────────────────────────────────────────────────────

/**
 * Mini-Max algorithm with depth limiting and alpha-beta pruning (optional future upgrade).
 *
 * @param {Array[][]} board  - current board state
 * @param {number}    depth  - remaining search depth (starts at 3)
 * @param {boolean}   isMaximizing - true = AI's turn, false = Human's turn
 * @returns {number} best score for the current player's perspective
 */
export function minimax(board, depth, isMaximizing) {
  // ── Terminal checks ─────────────────────────────────────────────────────
  if (checkWinner(board, AI)) return 100 + depth;     // AI wins (prefer sooner)
  if (checkWinner(board, PLAYER)) return -100 - depth; // Human wins (prefer blocking sooner)
  if (checkDraw(board)) return 0;

  // ── Depth limit reached → static heuristic ────────────────────────────
  if (depth === 0) return scoreBoard(board);

  const validMoves = getValidMoves(board);

  if (isMaximizing) {
    // AI is maximizing its score
    let bestScore = -Infinity;
    for (const col of validMoves) {
      const result = dropPiece(board, col, AI);
      if (!result) continue;
      const score = minimax(result.newBoard, depth - 1, false);
      bestScore = Math.max(bestScore, score);
    }
    return bestScore;
  } else {
    // Human is minimizing AI's score
    let bestScore = Infinity;
    for (const col of validMoves) {
      const result = dropPiece(board, col, PLAYER);
      if (!result) continue;
      const score = minimax(result.newBoard, depth - 1, true);
      bestScore = Math.min(bestScore, score);
    }
    return bestScore;
  }
}

/**
 * Entry point: picks the best column for the AI using Mini-Max (depth 3).
 * Iterates over all valid columns, simulates the move, and picks the one
 * with the highest minimax score.
 *
 * Priority:
 *  1. Winning move (score +100)
 *  2. Blocking human winning move (score -100 for human → AI sees high value)
 *  3. Best strategic position (heuristic)
 *
 * @param {Array[][]} board
 * @returns {number} best column index
 */
export function getBestMove(board) {
  const validMoves = getValidMoves(board);
  const DEPTH = 3;

  let bestScore = -Infinity;
  let bestCol = validMoves[0]; // fallback

  for (const col of validMoves) {
    const result = dropPiece(board, col, AI);
    if (!result) continue;

    // Evaluate this move; next turn is human's (minimizing)
    const score = minimax(result.newBoard, DEPTH - 1, false);

    if (score > bestScore) {
      bestScore = score;
      bestCol = col;
    }
  }

  return bestCol;
}
