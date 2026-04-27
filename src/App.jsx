/**
 * App.jsx
 * Root application component.
 * Orchestrates all game state: board, turns, scores, AI, modals, sound.
 *
 * Game Flow:
 *  1. Human clicks a column → piece drops
 *  2. Check win/draw
 *  3. If game ongoing → 500ms delay → AI move via Mini-Max (depth 3)
 *  4. Check win/draw again
 *  5. Show winner modal or continue
 */

import { useState, useEffect, useCallback, useRef } from "react";
import Board from "./components/Board";
import ScoreBoard from "./components/ScoreBoard";
import Controls from "./components/Controls";
import styles from "./App.module.css";

import {
  createEmptyBoard,
  dropPiece,
  checkWinner,
  checkDraw,
  getWinningCells,
  PLAYER,
  AI,
} from "./utils/gameLogic";
import { getBestMove } from "./utils/minimax";

// ─── Sound utility ────────────────────────────────────────────────────────────
/**
 * Plays a simple synthetic sound using the Web Audio API.
 * @param {"drop"|"win"|"lose"|"draw"} type
 */
function playSound(type, enabled) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (type) {
      case "drop":
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
        break;
      case "win":
        [523, 659, 784, 1047].forEach((freq, i) => {
          const o2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          o2.connect(g2);
          g2.connect(ctx.destination);
          o2.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
          g2.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.12);
          g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.25);
          o2.start(ctx.currentTime + i * 0.12);
          o2.stop(ctx.currentTime + i * 0.12 + 0.25);
        });
        break;
      case "lose":
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
        break;
      case "draw":
        osc.frequency.setValueAtTime(360, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
        break;
      default:
        break;
    }
  } catch (_) {
    // Silently ignore if AudioContext is unavailable
  }
}

// ─── Initial State ────────────────────────────────────────────────────────────
const INITIAL_SCORE = { humanWins: 0, aiWins: 0, draws: 0 };

export default function App() {
  // Board state
  const [board, setBoard] = useState(createEmptyBoard());
  // Whose turn: "human" | "ai"
  const [currentTurn, setCurrentTurn] = useState(PLAYER);
  // Winner: null | "human" | "ai" | "draw"
  const [winner, setWinner] = useState(null);
  // Cells that form the winning combo (for highlight)
  const [winningCells, setWinningCells] = useState([]);
  // Whether the AI is mid-calculation (blocks clicks)
  const [isAiThinking, setIsAiThinking] = useState(false);
  // Persistent score across rounds
  const [score, setScore] = useState(INITIAL_SCORE);
  // Number of moves in the current round
  const [moveCount, setMoveCount] = useState(0);
  // Coordinates of the last placed piece (for drop animation)
  const [lastMove, setLastMove] = useState(null);
  // Winner modal visibility
  const [showModal, setShowModal] = useState(false);
  // Sound toggle
  const [soundEnabled, setSoundEnabled] = useState(true);
  // Theme: "light" | "dark"  (persisted in localStorage)
  const [theme, setTheme] = useState(
    () => localStorage.getItem("cf4-theme") || "light"
  );

  // Apply data-theme to <html> whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cf4-theme", theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  // Ref to cancel pending AI timeout on unmount or restart
  const aiTimeoutRef = useRef(null);

  // ─── Handle a move for a given player ─────────────────────────────────────
  /**
   * Applies a move to the board, checks win/draw, and returns the updated state.
   * Does NOT flip turns — caller is responsible for that.
   * @param {Array[][]} currentBoard
   * @param {number}    column
   * @param {string}    player
   * @returns {{newBoard, didWin, isDraw, winCells, placedRow}}
   */
  const applyMove = useCallback((currentBoard, column, player) => {
    const result = dropPiece(currentBoard, column, player);
    if (!result) return null; // Column full — shouldn't happen with valid moves

    const { newBoard, row: placedRow } = result;
    const didWin = checkWinner(newBoard, player);
    const isDraw = !didWin && checkDraw(newBoard);
    const winCells = didWin ? getWinningCells(newBoard, player) : [];

    return { newBoard, didWin, isDraw, winCells, placedRow };
  }, []);

  // ─── Human move handler ────────────────────────────────────────────────────
  const handleColumnClick = useCallback(
    (col) => {
      // Guard: only allow clicks on human's turn with no winner
      if (currentTurn !== PLAYER || winner || isAiThinking) return;
      // Guard: column must be valid
      if (board[0][col] !== null) return;

      const move = applyMove(board, col, PLAYER);
      if (!move) return;

      const { newBoard, didWin, isDraw, winCells, placedRow } = move;

      playSound("drop", soundEnabled);
      setBoard(newBoard);
      setLastMove({ row: placedRow, col });
      setMoveCount((m) => m + 1);

      if (didWin) {
        setWinningCells(winCells);
        setWinner(PLAYER);
        setScore((s) => ({ ...s, humanWins: s.humanWins + 1 }));
        setShowModal(true);
        playSound("win", soundEnabled);
        return;
      }

      if (isDraw) {
        setWinner("draw");
        setScore((s) => ({ ...s, draws: s.draws + 1 }));
        setShowModal(true);
        playSound("draw", soundEnabled);
        return;
      }

      // Hand off to AI
      setCurrentTurn(AI);
    },
    [board, currentTurn, winner, isAiThinking, applyMove, soundEnabled]
  );

  // ─── AI move effect ────────────────────────────────────────────────────────
  useEffect(() => {
    if (currentTurn !== AI || winner) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsAiThinking(true);

    aiTimeoutRef.current = setTimeout(() => {
      const bestCol = getBestMove(board);
      const move = applyMove(board, bestCol, AI);

      if (!move) {
        setIsAiThinking(false);
        return;
      }

      const { newBoard, didWin, isDraw, winCells, placedRow } = move;

      playSound("drop", soundEnabled);
      setBoard(newBoard);
      setLastMove({ row: placedRow, col: bestCol });
      setMoveCount((m) => m + 1);
      setIsAiThinking(false);

      if (didWin) {
        setWinningCells(winCells);
        setWinner(AI);
        setScore((s) => ({ ...s, aiWins: s.aiWins + 1 }));
        setShowModal(true);
        playSound("lose", soundEnabled);
        return;
      }

      if (isDraw) {
        setWinner("draw");
        setScore((s) => ({ ...s, draws: s.draws + 1 }));
        setShowModal(true);
        playSound("draw", soundEnabled);
        return;
      }

      setCurrentTurn(PLAYER);
    }, 500); // 500ms realistic delay

    return () => clearTimeout(aiTimeoutRef.current);
  }, [currentTurn, winner, board, applyMove, soundEnabled]);

  // ─── Reset helpers ─────────────────────────────────────────────────────────
  /** Resets just the board; preserves score. */
  const handleNewRound = useCallback(() => {
    clearTimeout(aiTimeoutRef.current);
    setBoard(createEmptyBoard());
    setCurrentTurn(PLAYER);
    setWinner(null);
    setWinningCells([]);
    setIsAiThinking(false);
    setMoveCount(0);
    setLastMove(null);
    setShowModal(false);
  }, []);

  /** Full reset including score. */
  const handleRestart = useCallback(() => {
    handleNewRound();
    setScore(INITIAL_SCORE);
  }, [handleNewRound]);

  // ─── Derived values ────────────────────────────────────────────────────────
  const isDisabled = isAiThinking || !!winner;

  const modalContent = (() => {
    if (winner === PLAYER) return { emoji: "🎉", title: "You Won!", sub: "Excellent play! You outsmarted the AI.", color: "#ff6b6b" };
    if (winner === AI)     return { emoji: "🤖", title: "AI Wins!", sub: "The Mini-Max algorithm prevailed. Try again!", color: "#ffe066" };
    if (winner === "draw") return { emoji: "🤝", title: "It's a Draw!", sub: "A perfectly balanced battle.", color: "#a0a0c0" };
    return null;
  })();

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className={styles.app}>
      {/* ── Animated background orbs ─────────────────────────────────────── */}
      <div className={styles.bgOrb1} />
      <div className={styles.bgOrb2} />
      <div className={styles.bgOrb3} />

      <main className={styles.main}>
        {/* ── Title header ──────────────────────────────────────────────── */}
        <header className={styles.header}>
          <div className={styles.badge}>Mini-Max · Depth 3 · 4×4</div>
          <h1 className={styles.title}>
            <span className={styles.titleRed}>Connect</span>{" "}
            <span className={styles.titleYellow}>Four</span>
            <span className={styles.titleAi}> AI</span>
          </h1>
          <p className={styles.subtitle}>Human vs. Artificial Intelligence</p>
        </header>

        {/* ── Score board ───────────────────────────────────────────────── */}
        <ScoreBoard
          humanWins={score.humanWins}
          aiWins={score.aiWins}
          draws={score.draws}
          currentTurn={currentTurn}
          moveCount={moveCount}
          gameOver={!!winner}
          isAiThinking={isAiThinking}
        />

        {/* ── Game board ────────────────────────────────────────────────── */}
        <Board
          board={board}
          onColumnClick={handleColumnClick}
          disabled={isDisabled}
          winningCells={winningCells}
          lastMove={lastMove}
        />

        {/* ── Controls ──────────────────────────────────────────────────── */}
        <Controls
          onRestart={handleRestart}
          onNewRound={handleNewRound}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          disabled={isAiThinking}
        />

        {/* ── Legend ────────────────────────────────────────────────────── */}
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.red}`} /> You (Red)
          </span>
          <span className={styles.legendSep}>vs</span>
          <span className={styles.legendItem}>
            <span className={`${styles.legendDot} ${styles.yellow}`} /> AI (Yellow)
          </span>
        </div>
      </main>

      {/* ── Winner Modal ───────────────────────────────────────────────────── */}
      {showModal && modalContent && (
        <div
          className={styles.modalOverlay}
          onClick={handleNewRound}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
            style={{ "--modal-color": modalContent.color }}
          >
            <div className={styles.modalEmoji}>{modalContent.emoji}</div>
            <h2 id="modal-title" className={styles.modalTitle}>
              {modalContent.title}
            </h2>
            <p className={styles.modalSub}>{modalContent.sub}</p>

            <div className={styles.modalActions}>
              <button
                id="modal-new-round-btn"
                className={`${styles.modalBtn} ${styles.modalBtnPrimary}`}
                onClick={handleNewRound}
              >
                Play Again
              </button>
              <button
                id="modal-restart-btn"
                className={`${styles.modalBtn} ${styles.modalBtnSecondary}`}
                onClick={handleRestart}
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
