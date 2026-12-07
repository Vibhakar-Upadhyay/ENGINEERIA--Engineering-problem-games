# ENGINEERIA — The Interactive Engineering Challenge Lab

> **Learn. Experiment. Fail. Analyse. Solve.**  
> An offline-first interactive engineering laboratory featuring **51 individually implemented playable simulations** across five engineering, mathematics, computer science, physics, electrical, and AI domains.

---

## Core Architecture

- **Frontend Stack:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Zustand, Lucide React
- **Simulation & Math Engines (`src/engines/`):** Pure TypeScript modules isolated from React UI (Kirchhoff nodal Gaussian elimination, 0/1 DP, Held-Karp/2-opt TSP, adaptive 12-coin ternary decision tree, Barto-Sutton CartPole ODEs, SARSA vs Q-Learning, BFS/DFS searchers, variational brachistochrone integration)
- **Interactive Modules (`src/features/challenges/`):** 51 lazy-loaded custom challenge components mapped via `src/features/challenges/challengeComponents.ts`
- **Signature Lab Workbench (`src/components/shared/`):**
  - **5-Phase Flow:** Briefing → Pre-Experiment Hypothesis → Interactive Lab → Deep Analysis → Completion Debrief
  - **Concept X-Ray:** Live toggleable overlay exposing DP matrices, BFS/DFS queues, nodal voltages, center-of-mass markers, and reward functions
  - **Mistake Replay:** Chronological action log with jump-to-first-issue inspection
  - **4-Stage Deterministic AI Mentor:** Conceptual clue → Strategic direction → Specific guidance → Full explanation (offline-first, with clean `MentorProvider` interface for optional future server-side expansion)
  - **Engineering Lab Passport:** Transparent mastery calculation (`70% completion + 30% score-weighted completion`), earned credentials, and LocalStorage persistence (schema v1)
  - **Reverse Engineering & Custom Parameter Modes** across supported labs

---

## Five Domains & 51 Challenges

| Domain | Count | Highlights |
| :--- | :---: | :--- |
| **A. Logic & Systems Engineering** | 10 | Two-Egg Drop, Three Light Switches, Bridge & Torch, 25 Horses, Poisoned Wine, 12 Coins, Burning Ropes, Monty Hall, Water Jug, Fox/Goose/Beans |
| **B. Computer Science & Software** | 10 | TSP, Dining Philosophers, Byzantine Generals, Halting Problem, 0/1 Knapsack, Tower of Hanoi, Sleeping Barber, Two Generals, Producer-Consumer, N-Queens |
| **C. Mechanical, Civil & Physics** | 10 | Tacoma Narrows Flutter, Helium Balloon in Car, Bicycle & String, Boat & Anchor, Brick on Floating Block, Leaning Tower of Lire, Monkey & Hunter, Brachistochrone, Feynman's Sprinkler, Spinning Egg |
| **D. Electrical & Mathematical** | 10 | Infinite Resistor Grid, Seven Bridges of Königsberg, Two-Capacitor Paradox, Missing Dollar Ledger, Ant on Rubber Rope, 100-Mile Wire Fault, Birthday Paradox, Hilbert's Hotel, Cube of Resistors, Four-Color Map |
| **E. Artificial Intelligence & ML** | 11 | Missionaries & Cannibals, Paperclip Maximizer, Chinese Room, Multi-Armed Bandit, XOR Perceptron/MLP, Cliff Walking (SARSA vs Q-Learning), Frame Problem, Cart-Pole, Iterated Prisoner's Dilemma, Harbour Boat Reward Glitch, Moravec's Paradox |

---

## Local Setup & Commands

### Prerequisites
- Node.js `>= 20` (tested on Node `v24.19.0`)
- npm `>= 10`

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Type Check & Production Build
```bash
npm run typecheck
npm run build
```

### 4. Run Automated Tests
```bash
# Vitest unit tests (all 51 engines + registry + storage)
npm test

# Direct Node 24 engine verification runners (zero external dependencies)
node scripts/verify-logic.ts
node scripts/verify-cs.ts
node scripts/verify-physics.ts
node scripts/verify-electrical.ts
node scripts/verify-ai.ts
node scripts/verify-registry.ts
node scripts/verify-static-integrity.ts

# Playwright end-to-end browser suite (requires built app + Playwright browsers)
npx playwright install chromium
npm run build
npm run test:e2e
```

---

## Deployment Instructions

ENGINEERIA is a static single-page application (SPA) with zero backend or database dependencies and zero secret keys. Ready-to-deploy host configurations are already included:

- **Vercel:** [vercel.json](vercel.json) (build command `npm run build`, output `dist`, SPA rewrites & cache headers)
- **Netlify:** [netlify.toml](netlify.toml) & [public/_redirects](public/_redirects) (build command `npm run build`, publish `dist`, Node 20)
- **Cloudflare Pages:** Connect the repo with build command `npm run build` and output directory `dist` (uses `public/_redirects` copied into `dist/_redirects`)

### Optional: Custom Domain Sitemap
Before deploying to a custom domain, regenerate `public/sitemap.xml` with your live URL:
```bash
SITE_URL=https://your-domain.com npm run build:sitemap
npm run build
```

### Local Production Preview
```bash
npm run build
npm run preview
```
