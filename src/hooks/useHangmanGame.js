// Custom hook holding all the hangman game state and logic (reducer + effects),
// so the pages only render what it returns.

import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { fetchRandomWord } from '../services/hangmanApi.js'
import {
  generateMindGameCards,
  getMaskedWord,
  getUniqueLetters,
  isSingleLetter,
  normalizeLetter,
} from '../utils/gameLogic.js'

// The number of lives also selects how the figure is drawn (see HangmanFigure).
const LIVES_BY_DIFFICULTY = {
  easy: 9,      // gallows drawn progressively + full figure
  medium: 6,    // gallows shown + full figure
  hard: 4,      // gallows shown + simplified figure
}

// Speedrun time limit in seconds, by difficulty
const SPEEDRUN_SECONDS_BY_DIFFICULTY = {
  easy: 90,
  medium: 60,
  hard: 45,
}

// uniqueLetters: normalised letters to find (no spaces, accents or duplicates)
// remainingSeconds: speedrun only, null otherwise
// status: 'idle' | 'loading' | 'playing' | 'won' | 'lost' | 'error'
const initialState = {
  secretWord: '',
  uniqueLetters: [],
  guessedLetters: [],
  wrongLetters: [],
  mindGameCards: [],
  remainingLives: 6,
  remainingSeconds: null,
  hintUsed: false,
  streak: 0,
  status: 'idle',
  error: '',
}

// Applies a guess (right or wrong letter); shared by GUESS and MIND_REVEAL.
const applyGuessToState = (state, letter, mode) => {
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

// Several fields change together on each guess, hence a reducer rather than useState.
const reducer = (state, action) => {
  // New game: reset everything, keeping the streak in streak mode
  if (action.type === 'START_LOADING') {
    return {
      ...state,
      secretWord: '',
      uniqueLetters: [],
      guessedLetters: [],
      wrongLetters: [],
      mindGameCards: action.payload.mindGameCards,
      remainingLives: action.payload.lives,
      remainingSeconds: action.payload.seconds,  // null outside speedrun
      hintUsed: false,
      status: 'loading',
      error: '',
      streak: action.payload.mode === 'streak' ? state.streak : 0,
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
    if (state.status !== 'playing') {
      return state
    }

    const letter = action.payload.letter

    return applyGuessToState(state, letter, action.payload.mode)
  }

  // Mind game: the clicked card gets its final state (guessed or wrong)
  // and the letter is applied like a GUESS.
  if (action.type === 'MIND_REVEAL') {
    if (state.status !== 'playing') {
      return state
    }

    const card = state.mindGameCards.find((item) => item.id === action.payload.cardId)

    if (!card || card.state !== 'hidden') {
      return state
    }

    const nextState = applyGuessToState(state, card.letter, action.payload.mode)
    const nextCardState = state.uniqueLetters.includes(card.letter) ? 'guessed' : 'wrong'

    return {
      ...(nextState === state ? { ...state } : nextState),
      mindGameCards: state.mindGameCards.map((item) =>
        item.id === card.id ? { ...item, state: nextCardState } : item,
      ),
    }
  }

  // Hint in mind game mode: flip the card of the letter revealed by the hint
  if (action.type === 'REVEAL_MIND_CARD_BY_LETTER') {
    const card = state.mindGameCards.find(
      (item) => item.letter === action.payload.letter && item.state === 'hidden',
    )

    if (!card) {
      return state
    }

    return {
      ...state,
      mindGameCards: state.mindGameCards.map((item) =>
        item.id === card.id ? { ...item, state: 'guessed' } : item,
      ),
    }
  }

  // One hint per game
  if (action.type === 'USE_HINT') {
    return {
      ...state,
      hintUsed: true,
    }
  }

  // Speedrun timer: the game is lost when it reaches 0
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

  return state
}

// settings: { difficulty, hints, language }
// selectedMode: 'regular' | 'streak' | 'speedrun' | 'mindgame'
export const useHangmanGame = ({ settings, selectedMode }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  const maxLives = useMemo(() => {
    return LIVES_BY_DIFFICULTY[settings.difficulty] ?? 6
  }, [settings.difficulty])

  const speedrunSeconds = useMemo(() => {
    return SPEEDRUN_SECONDS_BY_DIFFICULTY[settings.difficulty] ?? 60
  }, [settings.difficulty])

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
        payload: {
          word,
          uniqueLetters,
        },
      })
    } catch (error) {
      dispatch({
        type: 'START_ERROR',
        payload: error instanceof Error ? error.message : 'Unexpected API error.',
      })
    }
  }, [maxLives, selectedMode, settings.language, speedrunSeconds])

  // Starts a new game on mount and whenever difficulty, mode or language change
  useEffect(() => {
    startNewGame()
  }, [startNewGame])

  // Speedrun timer, cleared when the round ends or the mode changes
  useEffect(() => {
    if (selectedMode !== 'speedrun' || state.status !== 'playing') {
      return undefined
    }

    const timerId = setInterval(() => {
      dispatch({ type: 'TICK', payload: { mode: selectedMode } })
    }, 1000)

    return () => clearInterval(timerId)
  }, [selectedMode, state.status])

  const onGuess = useCallback(
    (value) => {
      if (!isSingleLetter(value)) {
        return
      }

      // Normalised first, so "e" also matches "é", "è", "ê"…
      dispatch({
        type: 'GUESS',
        payload: {
          letter: normalizeLetter(value),
          mode: selectedMode,
        },
      })
    },
    [selectedMode],
  )

  const onMindGameReveal = useCallback(
    (cardId) => {
      if (selectedMode !== 'mindgame') {
        return
      }

      dispatch({
        type: 'MIND_REVEAL',
        payload: {
          cardId,
          mode: selectedMode,
        },
      })
    },
    [selectedMode],
  )

  // Hint: reveals the first letter not found yet
  const onHint = useCallback(() => {
    if (!settings.hints || state.hintUsed || state.status !== 'playing') {
      return
    }

    const hiddenLetter = state.uniqueLetters.find((letter) => !state.guessedLetters.includes(letter))

    if (!hiddenLetter) {
      return
    }

    dispatch({ type: 'USE_HINT' })
    dispatch({
      type: 'GUESS',
      payload: {
        letter: hiddenLetter,
        mode: selectedMode,
      },
    })

    if (selectedMode === 'mindgame') {
      dispatch({
        type: 'REVEAL_MIND_CARD_BY_LETTER',
        payload: {
          letter: hiddenLetter,
        },
      })
    }
  }, [selectedMode, settings.hints, state.guessedLetters, state.hintUsed, state.status, state.uniqueLetters])

  const maskedWord = useMemo(() => {
    return getMaskedWord(state.secretWord, state.guessedLetters)
  }, [state.secretWord, state.guessedLetters])

  // Letters to disable on the on-screen keyboard
  const usedLetters = useMemo(() => {
    return [...state.guessedLetters, ...state.wrongLetters]
  }, [state.guessedLetters, state.wrongLetters])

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
