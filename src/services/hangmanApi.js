// Fetches a random word from the remote hangman API, with a local word list
// as fallback so the game stays playable offline or when the API is down.

const API_BASE_URL = 'https://hangman.alexischarp.fr'

// Network timeout (ms), so a hanging request does not block the game
const API_TIMEOUT_MS = 6000

// Plain words without special characters, to stay safe
const FALLBACK_WORDS_BY_LOCALE = {
  'fr-FR': [
    'maison',
    'orage',
    'silence',
    'horizon',
    'verrou',
    'cendre',
    'foret',
    'bougie',
    'mystere',
    'frisson',
  ],
  'en-GB': [
    'shadow',
    'whisper',
    'midnight',
    'lantern',
    'hollow',
    'graveyard',
    'phantom',
    'silence',
    'mirror',
    'moonlight',
  ],
}

const pickFallbackWord = (locale) => {
  const words = FALLBACK_WORDS_BY_LOCALE[locale] ?? FALLBACK_WORDS_BY_LOCALE['en-GB']
  const randomIndex = Math.floor(Math.random() * words.length)
  return words[randomIndex]
}

// @param {string} locale - 'en-GB' | 'fr-FR'
// @returns {Promise<string>} the word; never rejects (falls back to a local word)
export const fetchRandomWord = async (locale) => {
  // The API expects a form-encoded POST body
  const body = new URLSearchParams()

  if (locale) {
    body.set('locale', locale)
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
      return pickFallbackWord(locale)
    }

    const data = await response.json()

    if (data.error) {
      return pickFallbackWord(locale)
    }

    if (!data.word || typeof data.word !== 'string') {
      return pickFallbackWord(locale)
    }

    return data.word
  } catch {
    // Network failure (offline, CORS, timeout…): play with a local word
    return pickFallbackWord(locale)
  } finally {
    clearTimeout(timeoutId)
  }
}
