// Hidden card grid for the "mind game" mode: the player reveals cards instead of
// typing, and the game logic decides whether the revealed letter is a hit.
//
// Card states: hidden (clickable), guessed (correct letter), wrong (missed, used up).

export const MindGameGrid = ({ cards, disabled, onReveal }) => {
  return (
    <div className="mindgame-grid" role="grid" aria-label="Mind game letter cards">
      {cards.map((card) => {
        const isHidden = card.state === 'hidden'
        const buttonClass = isHidden
          ? 'mind-card'
          : card.state === 'guessed'
            ? 'mind-card guessed'
            : 'mind-card wrong'

        return (
          <button
            key={card.id}
            type="button"
            className={buttonClass}
            disabled={disabled || !isHidden}
            onClick={() => onReveal(card.id)}
            aria-label={isHidden ? 'Hidden card' : `Revealed ${card.letter.toUpperCase()}`}
          >
            <span>{isHidden ? '?' : card.letter.toUpperCase()}</span>
          </button>
        )
      })}
    </div>
  )
}
