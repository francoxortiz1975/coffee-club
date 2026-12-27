// One text writes itself at a time. Whatever comes into view while another is still writing waits its turn,
// so on a long page the writing follows the scroll instead of everything starting at once.
let holder = null
const waiting = []

export function acquireTyping(key, start) {
  if (!holder) { holder = key; start(); return }
  waiting.push({ key, start })
}

export function releaseTyping(key) {
  if (holder !== key) return
  holder = null
  const next = waiting.shift()
  if (next) { holder = next.key; next.start() }
}

export function cancelTyping(key) {
  const i = waiting.findIndex((w) => w.key === key)
  if (i >= 0) waiting.splice(i, 1)
  releaseTyping(key)
}
