// SVG hangman figure. The drawing adapts to the number of lives:
//   9 (easy)   -> gallows drawn in 3 steps, then 6 body parts
//   6 (medium) -> gallows shown from the start, 6 body parts
//   4 (hard)   -> gallows shown from the start, 4 grouped body parts (arms together, legs together)

const FigureFrame = ({ children }) => {
  return (
    <svg viewBox="0 0 160 200" className="hangman-figure" aria-label="Hangman figure">
      <defs>
        <radialGradient id="figureFog" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#1c8f66" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#030507" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="100" rx="76" ry="92" className="figure-fog" fill="url(#figureFog)" />
      {children}
    </svg>
  )
}

const Head = () => {
  return (
    <>
      <circle className="head-part" cx="110" cy="55" r="15" />
      <line className="scar-part" x1="102" y1="48" x2="106" y2="55" />
      <line className="scar-part" x1="118" y1="48" x2="114" y2="55" />
      <circle className="eye-glow" cx="104" cy="55" r="1.8" />
      <circle className="eye-glow" cx="116" cy="55" r="1.8" />
    </>
  )
}

export const HangmanFigure = ({ wrongCount, maxLives }) => {
  // 9 lives (easy): the gallows is drawn progressively
  if (maxLives >= 9) {
    return (
      <FigureFrame>
        {/* Step 1: Base */}
        {wrongCount >= 1 && <line className="gallows-part" x1="20" y1="180" x2="120" y2="180" />}

        {/* Step 2: Post */}
        {wrongCount >= 2 && <line className="gallows-part" x1="50" y1="180" x2="50" y2="20" />}

        {/* Step 3: Beam + rope */}
        {wrongCount >= 3 && (
          <>
            <line className="gallows-part" x1="50" y1="20" x2="110" y2="20" />
            <line className="rope-part" x1="110" y1="20" x2="110" y2="40" />
          </>
        )}

        {/* Step 4: Head */}
        {wrongCount >= 4 && <Head />}

        {/* Step 5: Body */}
        {wrongCount >= 5 && <line className="body-part" x1="110" y1="70" x2="110" y2="120" />}

        {/* Step 6: Left arm */}
        {wrongCount >= 6 && <line className="body-part" x1="110" y1="85" x2="85" y2="105" />}

        {/* Step 7: Right arm */}
        {wrongCount >= 7 && <line className="body-part" x1="110" y1="85" x2="135" y2="105" />}

        {/* Step 8: Left leg */}
        {wrongCount >= 8 && <line className="body-part" x1="110" y1="120" x2="90" y2="150" />}

        {/* Step 9: Right leg */}
        {wrongCount >= 9 && <line className="body-part" x1="110" y1="120" x2="130" y2="150" />}
      </FigureFrame>
    )
  }

  // 4 lives (hard): gallows always visible, grouped body parts
  if (maxLives <= 4) {
    return (
      <FigureFrame>
        {/* Full gallows, always visible */}
        <line className="gallows-part" x1="20" y1="180" x2="120" y2="180" />
        <line className="gallows-part" x1="50" y1="180" x2="50" y2="20" />
        <line className="gallows-part" x1="50" y1="20" x2="110" y2="20" />
        <line className="rope-part" x1="110" y1="20" x2="110" y2="40" />

        {/* Step 1: Head */}
        {wrongCount >= 1 && <Head />}

        {/* Step 2: Body */}
        {wrongCount >= 2 && <line className="body-part" x1="110" y1="70" x2="110" y2="120" />}

        {/* Step 3: Both arms */}
        {wrongCount >= 3 && (
          <>
            <line className="body-part" x1="110" y1="85" x2="85" y2="105" />
            <line className="body-part" x1="110" y1="85" x2="135" y2="105" />
          </>
        )}

        {/* Step 4: Both legs */}
        {wrongCount >= 4 && (
          <>
            <line className="body-part" x1="110" y1="120" x2="90" y2="150" />
            <line className="body-part" x1="110" y1="120" x2="130" y2="150" />
          </>
        )}
      </FigureFrame>
    )
  }

  // 6 lives (medium, default): gallows always visible, 6 body parts
  return (
    <FigureFrame>
      {/* Full gallows, always visible */}
      <line className="gallows-part" x1="20" y1="180" x2="120" y2="180" />
      <line className="gallows-part" x1="50" y1="180" x2="50" y2="20" />
      <line className="gallows-part" x1="50" y1="20" x2="110" y2="20" />
      <line className="rope-part" x1="110" y1="20" x2="110" y2="40" />

      {/* Step 1: Head */}
      {wrongCount >= 1 && <Head />}

      {/* Step 2: Body */}
      {wrongCount >= 2 && <line className="body-part" x1="110" y1="70" x2="110" y2="120" />}

      {/* Step 3: Left arm */}
      {wrongCount >= 3 && <line className="body-part" x1="110" y1="85" x2="85" y2="105" />}

      {/* Step 4: Right arm */}
      {wrongCount >= 4 && <line className="body-part" x1="110" y1="85" x2="135" y2="105" />}

      {/* Step 5: Left leg */}
      {wrongCount >= 5 && <line className="body-part" x1="110" y1="120" x2="90" y2="150" />}

      {/* Step 6: Right leg */}
      {wrongCount >= 6 && <line className="body-part" x1="110" y1="120" x2="130" y2="150" />}
    </FigureFrame>
  )
}
