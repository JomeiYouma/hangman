// Pure helpers for the hangman logic (no React state, no side effects).

// Strips accents and lowercases: 'É' -> 'e', 'ç' -> 'c'.
// NFD splits a letter from its accent, then the combining marks (U+0300-U+036F) are removed.
const normalizeChar = (value) => {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// True for exactly one letter; accented letters are accepted (normalised first).
export const isSingleLetter = (value) => {
  if (!value || value.length !== 1) {
    return false
  }

  return /^[a-z]$/i.test(normalizeChar(value))
}

export const normalizeLetter = (value) => normalizeChar(value)

// One hidden card per letter a-z, shuffled each game.
// @returns {Array<{ id: string, letter: string, state: 'hidden'|'guessed'|'wrong' }>}
export const generateMindGameCards = () => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')

  // Fisher-Yates shuffle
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

// Unique normalised letters of a word. Spaces, hyphens and apostrophes are
// filtered out, so they never need to be guessed; accents are stripped, so
// guessing 'e' also covers 'é', 'è', 'ê'.
// getUniqueLetters('arc-en-ciel') -> ['a','r','c','e','n','i','l']
export const getUniqueLetters = (word) => {
  const letters = word
    .split('')
    .map(normalizeChar)
    .filter((char) => /^[a-z]$/i.test(char))

  return [...new Set(letters)]
}

// Masked word for display, characters separated by spaces: getMaskedWord('café', ['c','e']) -> 'C _ _ É'.
// Non-letters are shown as is. Guessed letters are compared in normalised form
// but displayed with their original accent, in upper case.
export const getMaskedWord = (word, guessedLetters) => {
  const guessedSet = new Set(guessedLetters)

  return word
    .split('')
    .map((char) => {
      const normalized = normalizeChar(char)

      if (!/^[a-z]$/i.test(normalized)) {
        return char
      }

      return guessedSet.has(normalized) ? char.toUpperCase() : '_'
    })
    .join(' ')
}
