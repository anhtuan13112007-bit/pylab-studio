function outputLines(text) {
  if (!text) return []
  return text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n')
}

export function comparePrediction(expected, actual) {
  const guess = outputLines(expected)
  const printed = outputLines(actual)
  for (let i = 0; i < Math.max(guess.length, printed.length); i++) {
    if (guess[i] !== printed[i]) return {line:i+1,expected:guess[i],actual:printed[i]}
  }
  return null
}
