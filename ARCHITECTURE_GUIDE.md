# 📋 Complete Guide - Hangman Game Architecture

> **Reference document for discussions about the code (can be imported into Notion).**
> Code excerpts are trimmed to what each section explains; the source files are the reference.

---

## 📑 Table of contents

1. [Overview](#overview)
2. [File structure](#file-structure)
3. [React concepts explained](#react-concepts)
4. [A game from start to finish](#game-flow)
5. [State management](#state-management)
6. [API and networking](#api)
7. [Game modes](#game-modes)
8. [Syntax and patterns](#syntax)

---

## <a name="overview"></a>🏗️ Overview

### Component hierarchy

```
React application
├─ index.html (DOM anchor)
│  └── <div id="root"></div>
│
├─ main.jsx (JavaScript entry point)
│  └── createRoot(root).render(<App />)
│
└─ App.jsx (root component)
   ├─ useState: currentPage, settings, selectedMode
   ├─ <FaultyTerminal /> (animated background)
   ├─ <Header /> (navigation)
   └─ renderPage()
      ├─ HomePage.jsx (when currentPage = 'home')
      │  ├─ useHangmanGame() (plain JavaScript, no TypeScript)
      │  ├─ <HangmanFigure />
      │  ├─ <WordDisplay />
      │  ├─ <Keyboard />
      │  └─ <MindGameGrid />
      │
      ├─ SettingsPage.jsx (when currentPage = 'settings')
      ├─ GameModePage.jsx (when currentPage = 'gamemode')
      └─ ContactPage.jsx (when currentPage = 'contact')
```

### Functional flow

```
User interacts
        ↓
Event (click, input)
        ↓
Handler (onGuess, onMindGameReveal, onHint)
        ↓
dispatch({ type, payload })
        ↓
reducer(state, action) → new state
        ↓
State updated in useReducer
        ↓
React detects the change → automatic re-render
        ↓
New derived values (maskedWord, statusMessage…)
        ↓
Child components receive new props
        ↓
Screen updated (DOM re-rendered)
```

---

## <a name="file-structure"></a>📁 File structure in detail

### 1. **main.jsx** — Entry point

**Role**: the only file the browser runs at startup.

```javascript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**Key concepts**:
- `createRoot(element)`: creates a "React root" on the DOM element
- `.render(<JSX />)`: asks React to turn the JSX into real DOM and insert it into the root
- `<StrictMode>`: enables extra checks in development (runs effects twice to check their cleanup)

**What is JSX?**
- JavaScript that looks like HTML/XML
- `<App />` becomes `React.createElement(App)`
- Compiled by Vite (React plugin)

---

### 2. **App.jsx** — Global orchestrator

**Role**: holds the 3 global states and decides which page to show.

```javascript
import { useState } from 'react'
import { Header } from './components/header.jsx'
import { HomePage } from './pages/HomePage.jsx'
// ... other imports

const App = () => {
  // --- Global state ---
  const [currentPage, setCurrentPage] = useState('home')
  const [settings, setSettings] = useState({
    difficulty: 'medium',   // 'easy' | 'medium' | 'hard'
    hints: true,            // hint button enabled or not
    language: 'en-GB',      // 'en-GB' | 'fr-FR'
  })
  const [selectedMode, setSelectedMode] = useState('regular')
  // 'regular' | 'streak' | 'speedrun' | 'mindgame'

  // --- Partial settings update ---
  const updateSettings = (partialSettings) => {
    setSettings((prev) => ({ ...prev, ...partialSettings }))
  }

  // --- Conditional rendering ---
  const renderPage = () => {
    if (currentPage === 'home') {
      return <HomePage settings={settings} selectedMode={selectedMode} />
    }
    if (currentPage === 'settings') {
      return <SettingsPage settings={settings} onChange={updateSettings} />
    }
    // etc...
  }

  return (
    <main className="app-shell">
      {/* FaultyTerminal background */}
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      <section className="page-content">{renderPage()}</section>
    </main>
  )
}

export default App
```

**Key concepts**:
- `useState`: hook for simple local state (a value + a setter)
- **Spread operator** (`...`): `{ ...prev, ...partialSettings }` merges two objects
  - Copies every property of `prev`, then overrides them with those of `partialSettings`
  - Example: `{ ...{ a: 1, b: 2 }, ...{ b: 3 } }` → `{ a: 1, b: 3 }`
- **Props**: data passed to child components as attributes
  - `<HomePage settings={settings} />` → HomePage receives `settings` in its destructuring

---

### 3. **pages/HomePage.jsx** — Game page

**Role**: assembles the game components and delegates the logic to the hook.

```javascript
import { useState } from 'react'
import { useHangmanGame } from '../hooks/useHangmanGame.js'
import { HangmanFigure } from '../components/HangmanFigure.jsx'
import { Keyboard } from '../components/Keyboard.jsx'
import { MindGameGrid } from '../components/MindGameGrid.jsx'
import { WordDisplay } from '../components/WordDisplay.jsx'

export const HomePage = ({ settings, selectedMode }) => {
  const [letter, setLetter] = useState('')

  // --- Custom hook call ---
  // Destructures the returned object into separate variables
  const {
    status,              // 'idle' | 'loading' | 'playing' | 'won' | 'lost' | 'error'
    error,               // Error message, if any
    maskedWord,          // Word with _ in place of letters not found yet
    usedLetters,         // Every letter played (right and wrong)
    wrongLetters,        // Wrong letters only
    mindGameCards,       // Cards for the mind game mode
    remainingLives,      // Lives left
    maxLives,            // Total number of lives
    remainingSeconds,    // Speedrun timer
    streak,              // Consecutive wins (streak mode)
    canUseHint,          // Boolean: hint available?
    onGuess,             // Function: play a letter
    onMindGameReveal,    // Function: reveal a card
    onHint,              // Function: use the hint
    startNewGame,        // Function: new game
  } = useHangmanGame({ settings, selectedMode })

  // --- Form submit handler ---
  const handleSubmit = (event) => {
    event.preventDefault()      // Prevents the page reload
    onGuess(letter)             // Sends the letter to the hook
    setLetter('')               // Clears the field
  }

  // --- Display labels ---
  const modeLabel =
    selectedMode === 'regular' ? 'Brute force'
    : selectedMode === 'streak' ? 'Chain breach'
    : selectedMode === 'speedrun' ? 'Time exploit'
    : 'Cipher memory'

  const statusMessage =
    status === 'loading' ? 'Initializing target hash...'
    : status === 'won' ? 'Password cracked.'
    : status === 'lost' ? 'Trace detected. Access denied.'
    : status === 'error' ? 'Network relay unavailable'
    : 'Breach in progress'

  // --- JSX ---
  return (
    <section className="card engine-layout">
      <div className="engine-topbar">
        <h2>Cracking Console</h2>
        <div className="chip-group">
          <span className="chip">{modeLabel}</span>
          <span className="chip">Stealth traces: {remainingLives}</span>
          {selectedMode === 'speedrun' && (
            <span className="chip">Watchdog: {remainingSeconds ?? 0}s</span>
          )}
          {selectedMode === 'streak' && (
            <span className="chip">Chain: {streak}</span>
          )}
        </div>
      </div>

      <HangmanFigure wrongCount={wrongLetters.length} maxLives={maxLives} />
      <WordDisplay maskedWord={maskedWord} />
      <p className="status-line">{statusMessage}</p>
      {error && <p className="error-line">{error}</p>}

      {selectedMode === 'mindgame' ? (
        <MindGameGrid cards={mindGameCards} disabled={status !== 'playing'} onReveal={onMindGameReveal} />
      ) : (
        <>
          <form className="guess-form" onSubmit={handleSubmit}>
            <input
              type="text"
              maxLength={1}
              value={letter}
              onChange={(event) => setLetter(event.target.value)}
              placeholder="Enter a letter"
              disabled={status !== 'playing'}
            />
            <button type="submit" disabled={status !== 'playing'}>Inject</button>
          </form>
          <Keyboard usedLetters={usedLetters} disabled={status !== 'playing'} onGuess={onGuess} />
        </>
      )}

      <div className="actions-row">
        <button onClick={startNewGame}>New target</button>
        <button disabled={!canUseHint} onClick={onHint}>Use backdoor</button>
      </div>
    </section>
  )
}
```

**Key concepts**:
- **Destructuring**: `const { status, error, ... } = object`
  - Extracts properties of an object into local variables
  - Same as: `const status = result.status; const error = result.error; ...`
- **Ternary operator**: `condition ? ifTrue : ifFalse`
  - A one-line if/else
- **Conditional rendering**: `{condition && <element />}`
  - Shows the element ONLY when the condition is true
- **Special attributes**:
  - `className` (instead of `class`, which is reserved in JS)
  - `disabled={condition}` (boolean)
  - `onChange`, `onSubmit`, `onClick` (events)

---

### 4. **hooks/useHangmanGame.js** — All the game logic

**Role**: encapsulates **ALL** the hangman business logic. It is the "brain" of the application.

#### 4.1 Configuration constants

```javascript
const LIVES_BY_DIFFICULTY = {
  easy: 9,      // Gallows drawn progressively + 6 body parts = 9 steps
  medium: 6,    // Gallows shown + 6 body parts
  hard: 4,      // Gallows shown + 4 body parts (grouped)
}

const SPEEDRUN_SECONDS_BY_DIFFICULTY = {
  easy: 90,     // 90 seconds in easy
  medium: 60,   // 60 seconds in medium
  hard: 45,     // 45 seconds in hard
}
```

**Why?** These constants centralise the configuration. To change the number of lives, change it here instead of searching everywhere.

#### 4.2 Initial state

```javascript
const initialState = {
  secretWord: '',           // The word to guess (API or fallback)
  uniqueLetters: [],        // Unique letters to find, normalised
  guessedLetters: [],       // Right letters found by the player
  wrongLetters: [],         // Wrong letters played
  mindGameCards: [],        // Cards of the mind game mode
  remainingLives: 6,        // Lives left (decreases on each mistake)
  remainingSeconds: null,   // Time left (speedrun mode) or null
  hintUsed: false,          // Hint used or not
  streak: 0,                // Consecutive wins
  status: 'idle',           // Current state
  error: '',                // Error message, if any
}
```

**Notes**:
- `status`: state machine. Values: `'idle'` → `'loading'` → `'playing'` → `'won'|'lost'`
- `uniqueLetters`: `getUniqueLetters('café')` → `['c','a','f','e']` (no duplicates, normalised)
- `remainingSeconds`: `null` except in speedrun mode (then the number of seconds left)

#### 4.3 Helper: applyGuessToState

```javascript
const applyGuessToState = (state, letter, mode) => {
  // Guard clause: letter already played, nothing to do
  if (state.guessedLetters.includes(letter) || state.wrongLetters.includes(letter)) {
    return state
  }

  const isCorrect = state.uniqueLetters.includes(letter)

  if (isCorrect) {
    const guessedLetters = [...state.guessedLetters, letter]
    const isWon = state.uniqueLetters.every((item) => guessedLetters.includes(item))

    return {
      ...state,
      guessedLetters,
      status: isWon ? 'won' : 'playing',
      streak: isWon && mode === 'streak' ? state.streak + 1 : mode === 'streak' ? state.streak : 0,
    }
  }

  // Wrong letter
  const wrongLetters = [...state.wrongLetters, letter]
  const remainingLives = state.remainingLives - 1
  const isLost = remainingLives <= 0

  return {
    ...state,
    wrongLetters,
    remainingLives,
    status: isLost ? 'lost' : 'playing',
    streak: isLost && mode === 'streak' ? 0 : state.streak,
  }
}
```

**Concepts**:
- **Guard clause**: early return that avoids nested `if/else`
- **every()**: returns `true` if ALL the elements match the condition
  - `[1,2,3].every(x => x > 0)` → `true`
  - `[1,2,3].every(x => x > 2)` → `false`
- **Array spread**: `[...array, newItem]` creates a new array with every element plus the new one at the end

#### 4.4 The reducer (state machine)

```javascript
const reducer = (state, action) => {
  // action = { type: 'ACTION_NAME', payload: data }

  if (action.type === 'START_LOADING') {
    return {
      ...state,
      secretWord: '',
      uniqueLetters: [],
      guessedLetters: [],
      wrongLetters: [],
      mindGameCards: action.payload.mindGameCards,
      remainingLives: action.payload.lives,
      remainingSeconds: action.payload.seconds,
      hintUsed: false,
      status: 'loading',
      error: '',
      streak: action.payload.mode === 'streak' ? state.streak : 0,
      // In streak mode, the current streak is KEPT
    }
  }

  if (action.type === 'START_SUCCESS') {
    return {
      ...state,
      secretWord: action.payload.word,
      uniqueLetters: action.payload.uniqueLetters,
      status: 'playing',
      error: '',
    }
  }

  if (action.type === 'START_ERROR') {
    return {
      ...state,
      status: 'error',
      error: action.payload,
    }
  }

  if (action.type === 'GUESS') {
    if (state.status !== 'playing') return state
    const letter = action.payload.letter
    return applyGuessToState(state, letter, action.payload.mode)
  }

  if (action.type === 'MIND_REVEAL') {
    if (state.status !== 'playing') return state
    const card = state.mindGameCards.find((item) => item.id === action.payload.cardId)
    if (!card || card.state !== 'hidden') return state

    const nextState = applyGuessToState(state, card.letter, action.payload.mode)
    const nextCardState = state.uniqueLetters.includes(card.letter) ? 'guessed' : 'wrong'

    return {
      ...(nextState === state ? { ...state } : nextState),
      mindGameCards: state.mindGameCards.map((item) =>
        item.id === card.id ? { ...item, state: nextCardState } : item,
      ),
    }
  }

  // REVEAL_MIND_CARD_BY_LETTER: after a hint in mind game mode,
  // flips the card of the revealed letter (see the source file)

  if (action.type === 'USE_HINT') {
    return { ...state, hintUsed: true }
  }

  if (action.type === 'TICK') {
    if (state.status !== 'playing' || state.remainingSeconds === null) {
      return state
    }
    const nextSeconds = state.remainingSeconds - 1
    const hasExpired = nextSeconds <= 0
    return {
      ...state,
      remainingSeconds: Math.max(0, nextSeconds),
      status: hasExpired ? 'lost' : state.status,
      streak: hasExpired && action.payload.mode === 'streak' ? 0 : state.streak,
    }
  }

  return state // Unknown action → no change
}
```

**Concepts**:
- **Reducer pattern**: pure function `(state, action) => newState`
  - Always return A NEW object, never modify the old one
  - No side effects (no setState, no API call in the reducer)
- **Action**: object `{ type: 'EXPLICIT_STRING', payload: data }`
- **find()**: returns the FIRST element that matches the condition
- **map()**: returns a NEW array with the same (or modified) elements
  - Here: updates one card while keeping the others

#### 4.5 The hook itself

```javascript
export const useHangmanGame = ({ settings, selectedMode }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  // --- useMemo: memoise a computed value ---
  const maxLives = useMemo(() => {
    return LIVES_BY_DIFFICULTY[settings.difficulty] ?? 6
  }, [settings.difficulty])  // ← recomputed ONLY when settings.difficulty changes

  const speedrunSeconds = useMemo(() => {
    return SPEEDRUN_SECONDS_BY_DIFFICULTY[settings.difficulty] ?? 60
  }, [settings.difficulty])

  // --- useCallback: memoise a function ---
  const startNewGame = useCallback(async () => {
    dispatch({
      type: 'START_LOADING',
      payload: {
        lives: maxLives,
        seconds: selectedMode === 'speedrun' ? speedrunSeconds : null,
        mode: selectedMode,
        mindGameCards: selectedMode === 'mindgame' ? generateMindGameCards() : [],
      },
    })

    try {
      const word = await fetchRandomWord(settings.language)
      const uniqueLetters = getUniqueLetters(word)

      dispatch({
        type: 'START_SUCCESS',
        payload: { word, uniqueLetters },
      })
    } catch (error) {
      dispatch({
        type: 'START_ERROR',
        payload: error instanceof Error ? error.message : 'Unexpected API error.',
      })
    }
  }, [maxLives, selectedMode, settings.language, speedrunSeconds])


  // --- useEffect: on mount ---
  useEffect(() => {
    startNewGame()
  }, [startNewGame])
  // When startNewGame changes (its dependencies changed) → starts a new game


  // --- useEffect: speedrun timer ---
  useEffect(() => {
    if (selectedMode !== 'speedrun' || state.status !== 'playing') {
      return undefined
    }

    const timerId = setInterval(() => {
      dispatch({ type: 'TICK', payload: { mode: selectedMode } })
    }, 1000)  // Every 1000 ms (1 second)

    return () => clearInterval(timerId)  // Cleanup: stops the timer
  }, [selectedMode, state.status])
  // Runs again when selectedMode or state.status changes


  // --- Functions exposed to the component ---
  const onGuess = useCallback(
    (value) => {
      if (!isSingleLetter(value)) return
      dispatch({
        type: 'GUESS',
        payload: {
          letter: normalizeLetter(value),  // 'É' → 'e'
          mode: selectedMode,
        },
      })
    },
    [selectedMode],
  )

  const onMindGameReveal = useCallback(
    (cardId) => {
      if (selectedMode !== 'mindgame') return
      dispatch({
        type: 'MIND_REVEAL',
        payload: { cardId, mode: selectedMode },
      })
    },
    [selectedMode],
  )

  const onHint = useCallback(() => {
    if (!settings.hints || state.hintUsed || state.status !== 'playing') return

    const hiddenLetter = state.uniqueLetters.find(
      (letter) => !state.guessedLetters.includes(letter)
    )

    if (!hiddenLetter) return

    dispatch({ type: 'USE_HINT' })
    dispatch({
      type: 'GUESS',
      payload: { letter: hiddenLetter, mode: selectedMode },
    })

    if (selectedMode === 'mindgame') {
      dispatch({ type: 'REVEAL_MIND_CARD_BY_LETTER', payload: { letter: hiddenLetter } })
    }
  }, [selectedMode, settings.hints, state.guessedLetters, state.hintUsed, state.status, state.uniqueLetters])

  // --- Derived values ---
  const maskedWord = useMemo(
    () => getMaskedWord(state.secretWord, state.guessedLetters),
    [state.secretWord, state.guessedLetters],
  )
  const usedLetters = useMemo(
    () => [...state.guessedLetters, ...state.wrongLetters],
    [state.guessedLetters, state.wrongLetters],
  )

  // --- Hook return value ---
  return {
    status: state.status,
    error: state.error,
    maskedWord,
    wrongLetters: state.wrongLetters,
    mindGameCards: state.mindGameCards,
    usedLetters,
    remainingLives: state.remainingLives,
    maxLives,
    remainingSeconds: state.remainingSeconds,
    streak: state.streak,
    hintUsed: state.hintUsed,
    canUseHint: settings.hints && !state.hintUsed && state.status === 'playing',
    onGuess,
    onMindGameReveal,
    onHint,
    startNewGame,
  }
}
```

**Key React concepts**:

| Hook | Purpose | Example |
|------|---------|---------|
| `useState(initial)` | Simple state | `const [count, setCount] = useState(0)` |
| `useReducer(fn, init)` | Complex state driven by actions | `const [state, dispatch] = useReducer(reducer, initialState)` |
| `useEffect(fn, deps)` | Side effects after render | API calls, timers, subscriptions |
| `useCallback(fn, deps)` | Memoise a function | Avoids recreating it on every render |
| `useMemo(fn, deps)` | Memoise a computation | Avoids recomputing it on every render |

**Why useCallback and useMemo?**
- Without them, functions and values would be recreated on every render
- Child components would receive "new" references → needless re-renders
- With the right dependencies → better performance

---

### 5. **utils/gameLogic.js** — Pure functions

**Role**: business logic WITHOUT React. Pure functions that take parameters and return a result.

```javascript
// --- normalizeChar (private) ---
const normalizeChar = (value) => {
  return value
    .normalize('NFD')                  // Splits letters from their accents
    .replace(/[̀-ͯ]/g, '')   // Removes the diacritics
    .toLowerCase()                     // Lower case
}
// Examples: 'É' → 'e', 'Ç' → 'c', 'A' → 'a'


// --- isSingleLetter ---
export const isSingleLetter = (value) => {
  if (!value || value.length !== 1) return false
  return /^[a-z]$/i.test(normalizeChar(value))
}
// Examples: 'a' → true, 'é' → true, "ab" → false, '' → false


// --- normalizeLetter ---
export const normalizeLetter = (value) => normalizeChar(value)
// Public shortcut to normalizeChar


// --- generateMindGameCards ---
export const generateMindGameCards = () => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')

  // Fisher-Yates shuffle: uniform shuffle
  for (let index = alphabet.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const current = alphabet[index]
    alphabet[index] = alphabet[randomIndex]
    alphabet[randomIndex] = current
  }

  return alphabet.map((letter, index) => ({
    id: `${letter}-${index}`,
    letter,
    state: 'hidden',
  }))
}
// Returns: [{ id: 'm-0', letter: 'm', state: 'hidden' }, ...]


// --- getUniqueLetters ---
export const getUniqueLetters = (word) => {
  const letters = word
    .split('')                                // 'café' → ['c','a','f','é']
    .map(normalizeChar)                       // → ['c','a','f','e']
    .filter((char) => /^[a-z]$/i.test(char))  // Drops non-letter characters

  return [...new Set(letters)]  // Removes duplicates and converts back to an array
}
// Examples:
//   getUniqueLetters('café')        → ['c','a','f','e']
//   getUniqueLetters('hello')       → ['h','e','l','o']
//   getUniqueLetters('arc-en-ciel') → ['a','r','c','e','n','i','l'] (hyphens dropped)


// --- getMaskedWord ---
export const getMaskedWord = (word, guessedLetters) => {
  const guessedSet = new Set(guessedLetters)

  return word
    .split('')
    .map((char) => {
      const normalized = normalizeChar(char)

      // Not a letter: shown as is
      if (!/^[a-z]$/i.test(normalized)) {
        return char
      }

      // Guessed letter: original character in upper case, otherwise an underscore
      return guessedSet.has(normalized) ? char.toUpperCase() : '_'
    })
    .join(' ')  // Separates characters with spaces for readability
}
// Examples:
//   getMaskedWord('café', ['c'])     → "C _ _ _"
//   getMaskedWord('café', ['c','e']) → "C _ _ É"
//   getMaskedWord('hello world', ['e']) → "_ E _ _ _   _ _ _ _ _"
//                                        (the space is kept and never needs guessing)
```

**JavaScript concepts**:

| Concept | Explanation | Example |
|---------|-------------|---------|
| `.split('')` | Turns a string into an array of characters | `'abc'.split('')` → `['a','b','c']` |
| `.map(fn)` | Applies a function to each element | `['a','b'].map(x => x.toUpperCase())` → `['A','B']` |
| `.filter(condition)` | Keeps only the matching elements | `[1,2,3].filter(x => x > 1)` → `[2,3]` |
| `.join(sep)` | Turns an array back into a string with a separator | `['a','b'].join('-')` → `'a-b'` |
| `new Set()` | Collection without duplicates; O(1) lookup | `new Set([1,1,2])` → `Set { 1, 2 }` |
| `/regex/` | Regular expressions for matching | `/^[a-z]$/i.test('A')` → `true` |
| `.normalize('NFD')` | Decomposes Unicode characters | `'é'.normalize('NFD')` → `'e'` + combining `´` |

---

### 6. **services/hangmanApi.js** — Networking

**Role**: calls the remote API to get a random word.

```javascript
const API_BASE_URL = 'https://hangman.alexischarp.fr'
const API_TIMEOUT_MS = 6000

const FALLBACK_WORDS_BY_LOCALE = {
  'fr-FR': ['maison', 'orage', 'silence', 'horizon', ...],
  'en-GB': ['shadow', 'whisper', 'midnight', 'lantern', ...],
}

const pickFallbackWord = (locale) => {
  const words = FALLBACK_WORDS_BY_LOCALE[locale] ?? FALLBACK_WORDS_BY_LOCALE['en-GB']
  const randomIndex = Math.floor(Math.random() * words.length)
  return words[randomIndex]
}

export const fetchRandomWord = async (locale) => {
  const body = new URLSearchParams()

  if (locale) {
    body.set('locale', locale)  // Adds "locale=fr-FR"
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
      signal: controller.signal,
    })

    if (!response.ok) {
      return pickFallbackWord(locale)  // Fallback on HTTP error
    }

    const data = await response.json()

    if (data.error) {
      return pickFallbackWord(locale)  // Fallback on API error
    }

    if (!data.word || typeof data.word !== 'string') {
      return pickFallbackWord(locale)  // Fallback on invalid response
    }

    return data.word
  } catch {
    return pickFallbackWord(locale)  // Fallback when the network is down
  } finally {
    clearTimeout(timeoutId)
  }
}
```

**async/await concepts**:

```javascript
// Before (callbacks/Promises)
fetch(url)
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error))

// After (async/await, easier to read)
async function getData() {
  try {
    const response = await fetch(url)
    const data = await response.json()
    console.log(data)
  } catch (error) {
    console.error(error)
  }
}
```

**URLSearchParams**: builds a request body

```javascript
const body = new URLSearchParams()
body.set('locale', 'fr-FR')
body.set('difficulty', 'hard')
// Result: "locale=fr-FR&difficulty=hard"
```

**AbortController**: 6-second timeout

```javascript
const controller = new AbortController()
const timeoutId = setTimeout(() => controller.abort(), 6000)
// No answer after 6 s → automatic abort
```

**Local fallback**: 20 built-in words (10 per language) for offline play

---

## <a name="react-concepts"></a>⚛️ React concepts explained

### 1. **React hooks**

A **hook** is a JavaScript function whose name starts with `use` and that uses React's APIs.

#### useState: simple state

```javascript
const [count, setCount] = useState(0)
// count = 0 (current value)
// setCount = function that changes the value

setCount(5)           // count becomes 5
setCount(prev => prev + 1)  // count becomes 6
// When setCount is called → React re-renders the component
```

#### useReducer: complex state

```javascript
const [state, dispatch] = useReducer(reducer, initialState)
// state = the current state object
// dispatch = function that sends actions

dispatch({ type: 'ACTION_NAME', payload: data })
// dispatch sends an ACTION to the reducer
// The reducer returns a new state
```

**When to use it?**
- `useState`: simple state (number, string, boolean)
- `useReducer`: complex state with several interdependent properties

#### useEffect: side effects

```javascript
useEffect(() => {
  // Runs AFTER the component renders
  console.log('Component rendered')

  return () => {
    // Cleanup: runs BEFORE the next run or on unmount
    console.log('Cleanup')
  }
}, [dependency1, dependency2])
// Dependencies: the effect runs again when one of them changes
```

**When to use it?**
- API calls
- Timers (setInterval, setTimeout)
- Subscriptions (WebSocket, etc.)
- DOM manipulation

**Common pitfalls**:
```javascript
useEffect(() => {
  // Runs on EVERY render (BAD for API calls)
  fetchData()
})

useEffect(() => {
  // Runs ONCE on mount (GOOD for initialisation)
  fetchData()
}, [])

useEffect(() => {
  // Runs when dependency changes
  fetchData(dependency)
}, [dependency])
```

#### useCallback: memoise a function

```javascript
const handleClick = useCallback(() => {
  console.log('Clicked')
}, [])
// Without useCallback: a new function is created on every render
// With useCallback: the same function is reused (optimisation)
```

**Purpose**: when this function is passed to a child as a prop, the child does not re-render needlessly.

#### useMemo: memoise a value

```javascript
const expensiveValue = useMemo(() => {
  // Expensive computation
  return someExpensiveCalculation()
}, [dependency])
// Result recomputed ONLY when dependency changes
```

### 2. **Component lifecycle**

```
User opens the app
        ↓
Component MOUNTED: effects run after the first render
        ↓
User interacts: state changes
        ↓
Component RE-RENDERED: the component function runs again, JSX re-evaluated
        ↓
useEffect runs if its dependencies changed
        ↓
If the dependencies changed: the cleanup runs, then the new effect
        ↓
User navigates away: component UNMOUNTED
        ↓
useEffect cleanup runs one last time
```

### 3. **Immutability in React**

**Golden rule**: NEVER modify state directly. Always return A NEW object.

```javascript
// ❌ BAD: direct mutation
state.count = 5
state.settings.difficulty = 'hard'

// ✅ GOOD: create a new object
setState({ ...state, count: 5 })
setState({
  ...state,
  settings: { ...state.settings, difficulty: 'hard' }
})
```

**Why?** React detects changes BY COMPARING references (===), not content. A new object = a different reference = React sees the change.

### 4. **Re-rendering in React**

```
Component renders
    ↓
JSX evaluated, result kept in memory
        ↓
React compares it with the previous JSX (diffing)
        ↓
Only the changed parts are updated in the DOM
        ↓
Browser repaint/reflow
        ↓
Screen updated
```

**Performance**: the smaller a component, the faster React can check it for changes.

---

## <a name="game-flow"></a>🔄 A game from start to finish

### 1. User opens the home page

```
HomePage.jsx mounts
        ↓
useHangmanGame() called
        ↓
useReducer returns state = initialState
        ↓
useEffect (dependency [startNewGame]) calls startNewGame()
```

### 2. startNewGame() runs

```
dispatch({ type: 'START_LOADING', ... })
        ↓
Reducer: state.status = 'loading'
        ↓
HomePage re-renders with status='loading'
        ↓
"Initializing target hash..." is shown
        ↓
Meanwhile: await fetchRandomWord(locale)
        ↓
API called (or local fallback after 6 s)
```

### 3. Word received from the API

```
word = 'elephant' (example)
        ↓
getUniqueLetters('elephant') = ['e','l','p','h','a','n','t']
        ↓
dispatch({ type: 'START_SUCCESS', payload: { word, uniqueLetters } })
        ↓
Reducer: state.secretWord = 'elephant', state.uniqueLetters = [...]
        ↓
Reducer: state.status = 'playing'
        ↓
HomePage re-renders with status='playing'
        ↓
maskedWord = getMaskedWord('elephant', []) = "_ _ _ _ _ _ _ _"
        ↓
Keyboard enabled, input field ready
```

### 4. User types 'E'

```
<input value="e" onChange={...} />
        ↓
setLetter('e')  ← HomePage local state changes
        ↓
HomePage re-renders, the field shows "e"
```

### 5. User clicks "Inject"

```
handleSubmit(event)
        ↓
onGuess('e')  ← calls the hook's function
        ↓
isSingleLetter('e') = true ✓
        ↓
dispatch({ type: 'GUESS', payload: { letter: 'e', mode: 'regular' } })
        ↓
setLetter('')  ← clears the field
```

### 6. Reducer handles GUESS

```
action.type = 'GUESS', payload.letter = 'e'
        ↓
applyGuessToState(state, 'e', 'regular')
        ↓
isCorrect = state.uniqueLetters.includes('e') = true ✓
        ↓
guessedLetters = ['e']
        ↓
isWon = uniqueLetters.every(letter => guessedLetters.includes(letter))
       = ['e','l','p','h','a','n','t'].every(...) = false (not all found)
        ↓
Returns { ...state, guessedLetters: ['e'], status: 'playing' }
```

### 7. HomePage re-renders with the new state

```
maskedWord = getMaskedWord('elephant', ['e'])
        ↓
'elephant'.split('')
  .map(char => normalized=normalizeChar(char),
       normalized in Set(['e']) ? char.toUpperCase() : '_')
  .join(' ')
        ↓
= "E _ E _ _ _ _ _"
        ↓
wrongLetters.length = 0
        ↓
HangmanFigure re-renders with wrongCount=0, maxLives=6
        ↓
Screen updates with the partly revealed word
```

### 8. User plays 'Z' (wrong letter)

```
isSingleLetter('z') = true ✓
        ↓
dispatch({ type: 'GUESS', payload: { letter: 'z', mode: 'regular' } })
        ↓
applyGuessToState(state, 'z', 'regular')
        ↓
isCorrect = uniqueLetters.includes('z') = false ❌
        ↓
wrongLetters = ['z']
        ↓
remainingLives = 6 - 1 = 5
        ↓
isLost = 5 <= 0 = false
        ↓
Returns { ...state, wrongLetters: ['z'], remainingLives: 5, status: 'playing' }
```

### 9. HomePage re-renders

```
maskedWord = getMaskedWord('elephant', ['e'])  (unchanged)
        ↓
wrongLetters = ['z']
        ↓
remainingLives = 5
        ↓
HangmanFigure re-renders with wrongCount=1, maxLives=6
        ↓
The figure gains one step
        ↓
usedLetters = ['e', 'z']  ← disabled on the on-screen keyboard
```

### 10. User wins or loses

```
All letters found:
  ↓
isWon = true
  ↓
dispatch → state.status = 'won'
  ↓
HomePage shows "Password cracked." ✓
  ↓
Keyboard and input disabled

remainingLives = 0:
  ↓
isLost = true
  ↓
dispatch → state.status = 'lost'
  ↓
HomePage shows "Trace detected. Access denied." ❌
  ↓
Keyboard and input disabled (the word is not revealed)
```

### 11. User clicks "New target"

```
onClick={startNewGame}
        ↓
dispatch({ type: 'START_LOADING', ... })  ← back to step 2
```

---

## <a name="state-management"></a>🎛️ State management

### Global state (App.jsx)

```javascript
const [currentPage, setCurrentPage] = useState('home')
const [settings, setSettings] = useState({ difficulty, hints, language })
const [selectedMode, setSelectedMode] = useState('regular')
```

**Who can change it?**
- Header (navigation) → changes `currentPage`
- SettingsPage → changes `settings`
- GameModePage → changes `selectedMode`

**Effect**:
- Changing `currentPage` → shows another page
- Changing `settings` → new game with the new configuration
- Changing `selectedMode` → new game with the new mode

### Local state (HomePage.jsx)

```javascript
const [letter, setLetter] = useState('')  // Temporary user input
```

**Who can change it?** Only HomePage
**Effect**: the text field display

### Game state (useHangmanGame)

```javascript
const [state, dispatch] = useReducer(reducer, initialState)
// state = complex object with 11 properties
```

**Possible transitions**:

```
'idle'
  ↓ (START_LOADING)
'loading'
  ↓ (START_SUCCESS or START_ERROR)
'playing'
  ↓ (GUESS or TICK)
'won' or 'lost'
  ↓ (START_LOADING again)
'loading' → 'playing'
```

**Events that change the state**:
- `onGuess`: user plays a letter → GUESS
- `onHint` → USE_HINT + GUESS (+ REVEAL_MIND_CARD_BY_LETTER in mind game mode)
- `onMindGameReveal` → MIND_REVEAL
- Speedrun timer → TICK every 1000 ms
- `startNewGame` → START_LOADING

---

## <a name="api"></a>🌐 API and networking

### API request

```
POST https://hangman.alexischarp.fr/
Content-Type: application/x-www-form-urlencoded

Body: locale=fr-FR
```

### Expected response

```json
{
  "word": "éléphant",
  "error": null
}
```

### Timeout

6 seconds at most. No answer → local fallback.

### Error handling

```
Network offline
  ↓ catch
Local fallback
  ↓
pickFallbackWord(locale)
  ↓
Built-in words: 'maison', 'orage', 'silence'… (20 in total)
```

### Fallback by locale

**fr-FR**: 'maison', 'orage', 'silence', 'horizon', 'verrou', 'cendre', 'foret', 'bougie', 'mystere', 'frisson'

**en-GB**: 'shadow', 'whisper', 'midnight', 'lantern', 'hollow', 'graveyard', 'phantom', 'silence', 'mirror', 'moonlight'

---

## <a name="game-modes"></a>🎮 Game modes

### Regular mode (Brute force)

```
- Lives: 6 (medium) / 9 (easy) / 4 (hard)
- No timer
- No streak
- No cards
- Goal: find the word before running out of lives
```

### Streak mode (Chain breach)

```
- Lives: by difficulty, as in regular mode
- No timer
- Streak counter: +1 per win, back to 0 on a loss
- Goal: win as many rounds in a row as possible
- The streak is kept when starting a new target
```

Code in the reducer:
```javascript
streak: isWon && mode === 'streak' ? state.streak + 1 : mode === 'streak' ? state.streak : 0
streak: isLost && mode === 'streak' ? 0 : state.streak
```

### Speedrun mode (Time exploit)

```
- Lives: by difficulty, as in regular mode
- Timer: 60 seconds (medium) / 90 (easy) / 45 (hard)
- Decreases by 1 every second
- Timer at 0: automatic loss
- No streak
- Goal: find the word before the time runs out
```

useEffect code:
```javascript
useEffect(() => {
  if (selectedMode !== 'speedrun' || state.status !== 'playing') return
  const timerId = setInterval(() => {
    dispatch({ type: 'TICK', payload: {...} })
  }, 1000)
  return () => clearInterval(timerId)
}, [selectedMode, state.status])
```

### Mind game mode (Cipher memory)

```
- 26 face-down cards (a-z), keyboard and text input disabled
- Clicking a card reveals its letter
- Right letter = card stays revealed as found
- Wrong letter = card stays revealed as missed, and costs a life
- Same logic as a normal guess
- Goal: find the word by revealing cards
```

Code:
```javascript
onMindGameReveal(cardId)
  ↓
dispatch({ type: 'MIND_REVEAL', payload: { cardId, mode } })
  ↓
Reducer: find the card, apply the GUESS logic, update the card state
```

---

## <a name="syntax"></a>💻 Syntax and patterns

### JavaScript ES6+

#### Arrow functions

```javascript
// Before (ES5)
function add(a, b) { return a + b }

// After (ES6)
const add = (a, b) => a + b

// Full syntax (with braces)
const add = (a, b) => {
  const result = a + b
  return result
}

// No parentheses with a single parameter
const double = x => x * 2
```

#### Destructuring

```javascript
// Objects
const { name, age } = { name: 'Alice', age: 30 }
// name = 'Alice', age = 30

const { name: personName } = obj  // Rename
// personName instead of name

// Arrays
const [first, second] = [1, 2, 3]
// first = 1, second = 2

// In parameters
function greet({ name, age }) {
  // ...
}
greet({ name: 'Alice', age: 30 })
```

#### Spread operator

```javascript
// Objects
const obj1 = { a: 1, b: 2 }
const obj2 = { ...obj1, c: 3 }
// obj2 = { a: 1, b: 2, c: 3 }

const obj3 = { ...obj1, b: 99 }
// obj3 = { a: 1, b: 99 }  (b overridden)

// Arrays
const arr1 = [1, 2, 3]
const arr2 = [...arr1, 4, 5]
// arr2 = [1, 2, 3, 4, 5]

const arr3 = [...arr1]
// Shallow copy
```

#### Template literals

```javascript
const name = 'Alice'
const age = 30

// Before
const msg = 'Hello ' + name + ', age: ' + age

// After
const msg = `Hello ${name}, age: ${age}`
// Expressions: ${expr}
```

#### Optional chaining (?.)

```javascript
const obj = { user: { name: 'Alice' } }

obj.user.name              // 'Alice'
obj.admin?.name            // undefined (no error if admin does not exist)
obj.admin?.profile?.email  // Safe chaining

// Also for functions
obj.callback?.()  // Calls it if it exists
```

#### Nullish coalescing (??)

```javascript
const value = null
value ?? 'default'  // 'default'

const count = 0
count ?? 10  // 0 (0 is neither null nor undefined)

const name = undefined
name ?? 'Anonymous'  // 'Anonymous'
```

### React patterns

#### Guard clauses

```javascript
// Bad (nesting)
if (condition1) {
  if (condition2) {
    if (condition3) {
      // Do something
    }
  }
}

// Good (guard clauses)
if (!condition1) return
if (!condition2) return
if (!condition3) return
// Do something
```

#### Functional updates

```javascript
// Bad (may be stale)
setCount(count + 1)

// Good (always uses the current value)
setCount(prev => prev + 1)
```

#### Conditional rendering

```javascript
// Option 1: logical AND
{status === 'won' && <WinMessage />}

// Option 2: ternary
{status === 'won' ? <WinMessage /> : <PlayMessage />}

// Option 3: switch (inside a function)
const renderContent = () => {
  switch (status) {
    case 'won': return <WinMessage />
    case 'lost': return <LoseMessage />
    default: return <PlayMessage />
  }
}
```

#### Dependency arrays

```javascript
useEffect(() => {
  // Runs on EVERY render
})

useEffect(() => {
  // Runs ONCE on mount
}, [])

useEffect(() => {
  // Runs when count changes
}, [count])

useEffect(() => {
  // Runs when count OR name changes
}, [count, name])
```

**Rule**: include EVERY outside variable used in the effect.

---

### TypeScript (not used yet)

**Why would TypeScript help?**
- Errors caught at compile time (not at runtime)
- Better autocompletion
- Code documented through types

**Example: typing the reducer**

```typescript
// Without TypeScript
const reducer = (state, action) => { ... }

// With TypeScript
type GameState = {
  secretWord: string
  guessedLetters: string[]
  wrongLetters: string[]
  remainingLives: number
  status: 'idle' | 'loading' | 'playing' | 'won' | 'lost' | 'error'
  error: string
}

type GameAction =
  | { type: 'START_LOADING'; payload: { lives: number } }
  | { type: 'START_SUCCESS'; payload: { word: string } }
  | { type: 'GUESS'; payload: { letter: string } }
  | { type: 'TICK' }

const reducer = (state: GameState, action: GameAction): GameState => { ... }
```

**Benefits**:
- `dispatch` only accepts the declared action types
- `state.invalidProperty` is a TypeScript error
- Functions return explicit types

---

## 📚 Key files summary

| File | Role | State? | API? | Re-render? |
|------|------|--------|------|------------|
| `main.jsx` | Entry point | No | No | No |
| `App.jsx` | Global navigation | Yes (3 states) | No | Yes |
| `HomePage.jsx` | Game page | Yes (letter) | No (goes through the hook) | Yes |
| `useHangmanGame.js` | Game logic | Yes (reducer) | Yes (API call) | No (exposes state to the component) |
| `gameLogic.js` | Pure functions | No | No | No |
| `hangmanApi.js` | Networking | No | Yes | No |
| UI components | Display | No | No | Yes (receive props) |

---

## 🎯 Key takeaways

1. **React is declarative**: you describe the UI and React renders it (unlike jQuery, where you drive the DOM imperatively)

2. **Unidirectional data flow**: data goes from parent to children through props. Children do NOT modify the data directly, they call functions received from the parent.

3. **State is the source of truth**: every important piece of data lives in state, never in a temporary variable.

4. **Re-rendering**: React re-runs components when state changes. It is fast thanks to the virtual DOM.

5. **Hooks**: bring state and side effects to function components (no classes).

6. **Immutability**: always create A NEW object/array instead of modifying the existing one.

7. **Separation of concerns**:
   - Components = display
   - Hooks = logic
   - Services = networking
   - Utils = computations

8. **Fallback strategy**: if the API is down, use built-in local data.
