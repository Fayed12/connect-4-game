/**
 * gameLogic.js
 * Core game logic utilities for Connect Four (4x4 board).
 * Handles board creation, piece dropping, move validation, win/draw detection.
 */

export const ROWS = 4;
export const COLS = 4;

export const PLAYER = "human";   // Red
export const AI = "ai";          // Yellow
export const EMPTY = null;

/**
 * Creates a fresh empty 4x4 board (2D array filled with null).
 * Row 0 = top, Row 3 = bottom.
 */
export function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
}

/**
 * Deep-clones a board so mutations don't affect the original.
 * @param {Array[][]} board
 * @returns {Array[][]} cloned board
 */
export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

/**
 * Returns all column indices where a piece can still be dropped.
 * A column is valid if its top cell is empty.
 * @param {Array[][]} board
 * @returns {number[]} valid column indices
 */
export function getValidMoves(board) {
  return Array.from({ length: COLS }, (_, c) => c).filter(
    (c) => board[0][c] === EMPTY
  );
}

/**
 * Drops a piece for `player` into `column`.
 * Piece falls to the lowest available row (gravity).
 * Returns a new board — original is never mutated.
 * @param {Array[][]} board
 * @param {number} column
 * @param {string} player - PLAYER or AI
 * @returns {{ newBoard: Array[][], row: number } | null} null if column is full
 */
export function dropPiece(board, column, player) {
  const newBoard = cloneBoard(board);
  // Scan from the bottom row upward
  for (let row = ROWS - 1; row >= 0; row--) {
    if (newBoard[row][column] === EMPTY) {
      newBoard[row][column] = player;
      return { newBoard, row };
    }
  }
  return null; // Column full
}

/**
 * Checks if a given player has 4 in a row anywhere on the board.
 * Checks: horizontal, vertical, diagonal (↘ and ↙).
 * @param {Array[][]} board
 * @param {string} player
 * @returns {boolean}
 */
export function checkWinner(board, player) {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[r][c] === player &&
        board[r][c + 1] === player &&
        board[r][c + 2] === player &&
        board[r][c + 3] === player
      )
        return true;
    }
  }

  // Vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      if (
        board[r][c] === player &&
        board[r + 1][c] === player &&
        board[r + 2][c] === player &&
        board[r + 3][c] === player
      )
        return true;
    }
  }

  // Diagonal ↘
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[r][c] === player &&
        board[r + 1][c + 1] === player &&
        board[r + 2][c + 2] === player &&
        board[r + 3][c + 3] === player
      )
        return true;
    }
  }

  // Diagonal ↙
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = COLS - 1; c >= 3; c--) {
      if (
        board[r][c] === player &&
        board[r + 1][c - 1] === player &&
        board[r + 2][c - 2] === player &&
        board[r + 3][c - 3] === player
      )
        return true;
    }
  }

  return false;
}

/**
 * Returns the winning cell coordinates for a player, used to highlight them.
 * @param {Array[][]} board
 * @param {string} player
 * @returns {Array<{row:number, col:number}>} winning cells or []
 */
export function getWinningCells(board, player) {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[r][c] === player &&
        board[r][c + 1] === player &&
        board[r][c + 2] === player &&
        board[r][c + 3] === player
      ) {
        return [
          { row: r, col: c },
          { row: r, col: c + 1 },
          { row: r, col: c + 2 },
          { row: r, col: c + 3 },
        ];
      }
    }
  }

  // Vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      if (
        board[r][c] === player &&
        board[r + 1][c] === player &&
        board[r + 2][c] === player &&
        board[r + 3][c] === player
      ) {
        return [
          { row: r, col: c },
          { row: r + 1, col: c },
          { row: r + 2, col: c },
          { row: r + 3, col: c },
        ];
      }
    }
  }

  // Diagonal ↘
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (
        board[r][c] === player &&
        board[r + 1][c + 1] === player &&
        board[r + 2][c + 2] === player &&
        board[r + 3][c + 3] === player
      ) {
        return [
          { row: r, col: c },
          { row: r + 1, col: c + 1 },
          { row: r + 2, col: c + 2 },
          { row: r + 3, col: c + 3 },
        ];
      }
    }
  }

  // Diagonal ↙
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = COLS - 1; c >= 3; c--) {
      if (
        board[r][c] === player &&
        board[r + 1][c - 1] === player &&
        board[r + 2][c - 2] === player &&
        board[r + 3][c - 3] === player
      ) {
        return [
          { row: r, col: c },
          { row: r + 1, col: c - 1 },
          { row: r + 2, col: c - 2 },
          { row: r + 3, col: c - 3 },
        ];
      }
    }
  }

  return [];
}

/**
 * Returns true if all cells are filled (no more valid moves).
 * @param {Array[][]} board
 * @returns {boolean}
 */
export function checkDraw(board) {
  return getValidMoves(board).length === 0;
}
