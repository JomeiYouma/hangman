// Game page: wires useHangmanGame to the display components (figure, word, keyboard or card grid).

import { useState } from 'react'
import { useHangmanGame } from '../hooks/useHangmanGame.js'
import { HangmanFigure } from '../components/HangmanFigure.jsx'
import { Keyboard } from '../components/Keyboard.jsx'
import { MindGameGrid } from '../components/MindGameGrid.jsx'
import { WordDisplay } from '../components/WordDisplay.jsx'

export const HomePage = ({ settings, selectedMode }) => {
  const [letter, setLetter] = useState('')

  const {
    status,
    error,
    maskedWord,
    usedLetters,
    wrongLetters,
    mindGameCards,
    remainingLives,
    maxLives,
    remainingSeconds,
    streak,
    canUseHint,
    onGuess,
    onMindGameReveal,
    onHint,
    startNewGame,
  } = useHangmanGame({ settings, selectedMode })

  const handleSubmit = (event) => {
    event.preventDefault()
    onGuess(letter)
    setLetter('')
  }

  const modeLabel =
    selectedMode === 'regular'
      ? 'Brute force'
      : selectedMode === 'streak'
        ? 'Chain breach'
        : selectedMode === 'speedrun'
          ? 'Time exploit'
          : 'Cipher memory'

  const statusMessage =
    status === 'loading'
      ? 'Initializing target hash...'
      : status === 'won'
        ? 'Password cracked.'
        : status === 'lost'
          ? 'Trace detected. Access denied.'
          : status === 'error'
            ? 'Network relay unavailable'
            : 'Breach in progress'

  return (
    <section className="card engine-layout">
      <div className="engine-topbar">
        <h2>Cracking Console</h2>
        <div className="chip-group">
          <span className="chip">{modeLabel}</span>
          <span className="chip">Stealth traces: {remainingLives}</span>
          {selectedMode === 'speedrun' && <span className="chip">Watchdog: {remainingSeconds ?? 0}s</span>}
          {selectedMode === 'streak' && <span className="chip">Chain: {streak}</span>}
        </div>
      </div>

      <HangmanFigure wrongCount={wrongLetters.length} maxLives={maxLives} />

      <WordDisplay maskedWord={maskedWord} />

      <p className="status-line">{statusMessage}</p>
      {error && <p className="error-line">{error}</p>}

      {/* Mind game mode replaces the text input and keyboard with the card grid */}
      {selectedMode === 'mindgame' ? (
        <>
          <p className="mindgame-instruction">Reveal a card to attempt a letter. Wrong reveals consume a life.</p>
          <MindGameGrid cards={mindGameCards} disabled={status !== 'playing'} onReveal={onMindGameReveal} />
        </>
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
            <button className="primary-btn" type="submit" disabled={status !== 'playing'}>
              Inject
            </button>
          </form>

          <Keyboard usedLetters={usedLetters} disabled={status !== 'playing'} onGuess={onGuess} />
        </>
      )}

      <div className="actions-row">
        <button className="secondary-btn" onClick={startNewGame}>
          New target
        </button>
        <button className="secondary-btn" disabled={!canUseHint} onClick={onHint}>
          Use backdoor
        </button>
      </div>
    </section>
  )
}
