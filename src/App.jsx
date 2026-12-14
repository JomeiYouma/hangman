// Root component: holds the global state (current page, settings, game mode)
// and renders the matching page. Navigation is a simple state switch, no router.

import { useState } from 'react'
import { Header } from './components/header.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'
import { GameModePage } from './pages/GameModePage.jsx'
import { ContactPage } from './pages/ContactPage.jsx'
import FaultyTerminal from './components/FaultyTerminal.jsx'
import './styles/app.css'

const App = () => {
	// 'home' | 'settings' | 'gamemode' | 'contact'
	const [currentPage, setCurrentPage] = useState('home')

	const [settings, setSettings] = useState({
		difficulty: 'medium',   // 'easy' | 'medium' | 'hard'
		hints: true,            // hint button enabled
		language: 'en-GB',      // 'en-GB' | 'fr-FR'
	})

	const [selectedMode, setSelectedMode] = useState('regular')

	// Merges a partial update, e.g. updateSettings({ difficulty: 'hard' })
	const updateSettings = (partialSettings) => {
		setSettings((prev) => ({ ...prev, ...partialSettings }))
	}

	const renderPage = () => {
		if (currentPage === 'home') {
			return <HomePage settings={settings} selectedMode={selectedMode} />
		}

		if (currentPage === 'settings') {
			return <SettingsPage settings={settings} onChange={updateSettings} />
		}

		if (currentPage === 'gamemode') {
			return <GameModePage selectedMode={selectedMode} onChange={setSelectedMode} />
		}

		if (currentPage === 'contact') {
			return <ContactPage />
		}

		// Unknown page: fall back to the game
		return <HomePage settings={settings} selectedMode={selectedMode} />
	}

	return (
		<main className="app-shell">
			<div className="terminal-bg-layer" aria-hidden="true">
				<FaultyTerminal
					scale={1.5}
					gridMul={[2, 1]}
					digitSize={1.2}
					timeScale={0.5}
					pause={false}
					scanlineIntensity={0.5}
					glitchAmount={1}
					flickerAmount={1}
					noiseAmp={1}
					chromaticAberration={0}
					dither={0}
					curvature={0.1}
					tint="#A7EF9E"
					mouseReact
					mouseStrength={0.5}
					pageLoadAnimation
					brightness={0.6}
				/>
			</div>

			<div className="app-content-layer">
			<Header currentPage={currentPage} onNavigate={setCurrentPage} />
			<section className="page-content">{renderPage()}</section>
			</div>
		</main>
	)
}

export default App
