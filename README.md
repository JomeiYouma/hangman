# Cipher Breach: Hangman Protocol

Hangman in React, staged as a password-cracking terminal with four game modes.

**Play online:** https://jomeiyouma.github.io/hangman/

## Features

- Four game modes:
  - **Brute force**: classic hangman.
  - **Chain breach**: consecutive wins build a streak.
  - **Time exploit**: beat the timer (90 / 60 / 45 s depending on difficulty).
  - **Cipher memory**: reveal hidden letter cards instead of typing.
- Three difficulty levels (9, 6 or 4 lives), each with its own way of drawing the figure.
- English or French words, accent-insensitive guesses (`e` also reveals `é`, `è`, `ê`).
- One hint per game (can be turned off in the settings).
- Words come from a remote API with a 6 s timeout and a local word list as fallback.
- Animated terminal background (OGL shader) and a draggable 3D badge on the contact page.

The interface is in English.

## Stack

React 19, Vite 7, Three.js with React Three Fiber, Drei and Rapier (3D badge), OGL (terminal background), ESLint.

## Run locally

```bash
npm install
npm run dev      # development server
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run lint     # ESLint
```

## Deployment

`.github/workflows/deploy-pages.yml` builds and deploys to GitHub Pages on every push to `main` or `dev`. The Vite `base` is set automatically from the repository name when the build runs in GitHub Actions (`vite.config.js`), and is `/` locally.

## Project structure

- `src/App.jsx`: global state (page, settings, mode) and page switching
- `src/hooks/useHangmanGame.js`: game state and rules (reducer, timer, hint)
- `src/services/hangmanApi.js`: word API call and local fallback
- `src/utils/gameLogic.js`: pure helpers (normalisation, masked word, mind game cards)
- `src/pages/`: game, settings, game mode and contact pages
- `src/components/`: hangman figure, keyboard, card grid, terminal background, 3D badge

`ARCHITECTURE_GUIDE.md` walks through the architecture and the game flow in detail.

## Context

Academic project (MMI, 2026).
