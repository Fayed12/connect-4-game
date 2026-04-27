# 🔴🟡 Connect Four AI — Mini-Max Algorithm

> A fully playable **4×4 Connect Four** game where a Human player faces an AI opponent powered by the **Mini-Max algorithm (depth = 3)**.  
> Built as an AI course project using **React + JavaScript + CSS Modules**.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Live Demo](#-live-demo)
- [Features](#-features)
- [Game Rules](#-game-rules)
- [AI — Mini-Max Algorithm](#-ai--mini-max-algorithm)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Game Logic Reference](#-game-logic-reference)
- [Evaluation & Heuristics](#-evaluation--heuristics)
- [Screenshots](#-screenshots)
- [Author](#-author)

---

## 🧠 Overview

This project is a complete AI mini-project that demonstrates the **Mini-Max decision-making algorithm** applied to the classic Connect Four game on a reduced **4×4 board**. The AI evaluates every possible game state up to **depth 3**, assigns scores based on winning potential, and picks the optimal column to play.

The application is built with a premium **dark glassmorphism UI** with smooth animations, sound effects, a persistent scoreboard, and a winner modal — designed to look impressive for a university presentation.

---

## 🚀 Live Demo

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎮 4×4 Board | Compact board — first to connect 4 wins |
| 🤖 AI Opponent | Mini-Max algorithm, depth = 3 |
| ⏱ AI Delay | 500 ms thinking delay for realism |
| 🧠 "AI is thinking…" | Animated indicator while AI computes |
| 🏆 Scoreboard | Tracks Human Wins / AI Wins / Draws |
| 🔄 New Round | Reset board, keep score |
| ⟳ Restart | Full reset including score |
| ✨ Win Highlight | Winning 4 cells pulse with glow animation |
| 🎵 Sound Effects | Web Audio API — drop, win, lose, draw sounds |
| 🔇 Sound Toggle | Mute/unmute button |
| 📊 Move Counter | Tracks moves per round |
| 🏅 Winner Modal | Pop-up with play again / reset options |
| 🌑 Dark Mode | Premium dark glassmorphism UI |
| 📱 Responsive | Works on desktop and mobile |

---

## 🎮 Game Rules

- Board: **4 rows × 4 columns**
- **Human = 🔴 Red** &nbsp;|&nbsp; **AI = 🟡 Yellow**
- Click a **▼ column button** to drop your piece — it falls to the lowest empty row (gravity)
- First player to align **4 pieces** horizontally, vertically, or diagonally **wins**
- If the board fills with no winner → **Draw**

---

## 🤖 AI — Mini-Max Algorithm

### How It Works

The AI uses the classic **Mini-Max** recursive algorithm:

```
minimax(board, depth, isMaximizing)
```

- **Maximizing player** → AI tries to maximize its score
- **Minimizing player** → Human tries to minimize AI's score
- Search depth is **3** levels deep

### Decision Priority

1. **Winning move** — if AI can win immediately, it plays it
2. **Blocking move** — if human is about to win, AI blocks
3. **Best strategic move** — highest heuristic score from evaluation

### Terminal Scores

| Outcome | Score |
|---|---|
| AI Wins | `+100 + remaining depth` |
| Human Wins | `-100 - remaining depth` |
| Draw | `0` |
| Depth limit | Heuristic evaluation |

---

## 🛠 Tech Stack

| Technology | Role |
|---|---|
| **React 19** | UI framework — functional components |
| **JavaScript (ES2022)** | Game logic & AI algorithm |
| **CSS Modules** | Scoped component styling |
| **Vite 8** | Dev server & build tool |
| **Web Audio API** | Synthetic sound effects (no files needed) |
| **Google Fonts — Inter** | Premium typography |

---

## 📁 Project Structure

```
connect-4-game/
├── index.html                  # App entry — SEO meta tags, title
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                # React root render
    ├── index.css               # Global reset + typography
    ├── App.jsx                 # 🎯 Root component — all game state
    ├── App.module.css          # App layout + modal + background orbs
    │
    ├── components/
    │   ├── Board.jsx           # 4×4 grid + column drop buttons
    │   ├── Board.module.css
    │   ├── Cell.jsx            # Individual cell (hole + chip)
    │   ├── Cell.module.css     # Drop animation + win pulse
    │   ├── ScoreBoard.jsx      # Score cards + turn indicator
    │   ├── ScoreBoard.module.css
    │   ├── Controls.jsx        # Restart / New Round / Sound toggle
    │   └── Controls.module.css
    │
    └── utils/
        ├── gameLogic.js        # Pure game functions (no React)
        └── minimax.js          # Mini-Max + heuristic evaluation
```

---

## ⚡ Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/connect-4-game.git
cd connect-4-game

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📐 Game Logic Reference

All pure functions live in `src/utils/gameLogic.js`:

| Function | Description |
|---|---|
| `createEmptyBoard()` | Returns a fresh 4×4 board (2D array of `null`) |
| `cloneBoard(board)` | Deep-clones board to avoid mutation |
| `getValidMoves(board)` | Returns column indices where a piece can drop |
| `dropPiece(board, col, player)` | Returns `{ newBoard, row }` after gravity drop |
| `checkWinner(board, player)` | Returns `true` if player has 4 in a row |
| `getWinningCells(board, player)` | Returns `[{row, col}]` of the winning 4 cells |
| `checkDraw(board)` | Returns `true` if board is full with no winner |

---

## 📊 Evaluation & Heuristics

When Mini-Max reaches **depth = 0**, `scoreBoard()` in `minimax.js` evaluates the position:

| Factor | Score |
|---|---|
| AI 4-in-a-row (window) | `+100` |
| AI 3 + 1 empty (window) | `+10` |
| AI 2 + 2 empty (window) | `+3` |
| Human 3 + 1 empty (block) | `-8` |
| Human 2 + 2 empty (block) | `-2` |
| AI piece in center column (1 or 2) | `+2` |

Windows are evaluated across all horizontal, vertical, and both diagonal directions.

---

## 👨‍💻 Author

**Fayed** — AI Course Project  
Built with React + Mini-Max Algorithm  
University submission · 2026
