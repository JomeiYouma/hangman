const MODES = [
  {
    key: 'regular',
    title: 'Brute force',
    description: 'Classic letter attack with limited traces.',
  },
  {
    key: 'streak',
    title: 'Chain breach',
    description: 'Crack consecutive passwords to raise your chain score.',
  },
  {
    key: 'speedrun',
    title: 'Time exploit',
    description: 'Break the target before the watchdog timer expires.',
  },
  {
    key: 'mindgame',
    title: 'Cipher memory',
    description: 'Reveal hidden glyph cards. Keyboard injection is disabled.',
  },
]

export const GameModePage = ({ selectedMode, onChange }) => {
  return (
    <section className="card">
      <h2>Gamemode</h2>
      <div className="mode-grid">
        {MODES.map((mode) => (
          <button
            key={mode.key}
            className={selectedMode === mode.key ? 'mode-card active' : 'mode-card'}
            onClick={() => onChange(mode.key)}
          >
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
