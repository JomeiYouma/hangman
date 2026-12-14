// Masked word, e.g. "C _ F É". Spaces in the original word show as wider gaps.
export const WordDisplay = ({ maskedWord }) => {
  return <p className="word-display">{maskedWord}</p>
}
