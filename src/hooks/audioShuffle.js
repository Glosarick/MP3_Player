export const buildShuffleQueue = (length, excludeIndex) => {
  const indices = Array.from({ length }, (_, i) => i).filter((i) => i !== excludeIndex)
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  return indices
}

export const takeNextShuffle = (current, length, queueRef, buildQueue = buildShuffleQueue) => {
  if (length <= 1) return current
  if (!queueRef.current.length) {
    queueRef.current = buildQueue(length, current)
  }
  const [nextIndex, ...rest] = queueRef.current
  queueRef.current = rest
  return nextIndex ?? current
}
