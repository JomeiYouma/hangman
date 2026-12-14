// Settings page: difficulty, word language and hint toggle.
// onChange receives a partial settings object, merged by App.
export const SettingsPage = ({ settings, onChange }) => {
  return (
    <section className="card">
      <h2>System Config</h2>

      <div className="field-row">
        <label htmlFor="difficulty">Firewall level</label>
        <select
          id="difficulty"
          value={settings.difficulty}
          onChange={(event) => onChange({ difficulty: event.target.value })}
        >
          <option value="easy">Low</option>
          <option value="medium">Elevated</option>
          <option value="hard">Critical</option>
        </select>
      </div>

      <div className="field-row">
        <label htmlFor="language">Target locale</label>
        <select
          id="language"
          value={settings.language}
          onChange={(event) => onChange({ language: event.target.value })}
        >
          <option value="en-GB">English (UK)</option>
          <option value="fr-FR">Français</option>
        </select>
      </div>

      <div className="field-row checkbox-row">
        <label htmlFor="hints">Enable backdoor hint</label>
        <input
          id="hints"
          type="checkbox"
          checked={settings.hints}
          onChange={(event) => onChange({ hints: event.target.checked })}
        />
      </div>
    </section>
  )
}
