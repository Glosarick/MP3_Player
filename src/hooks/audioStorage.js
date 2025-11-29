export const VOLUME_KEY = 'audio-player-volume'
export const STATE_KEY = 'audio-player-state'

export const getStoredVolume = () => {
  if (typeof localStorage === 'undefined') return 0.7
  const saved = parseFloat(localStorage.getItem(VOLUME_KEY))
  if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved
  return 0.7
}

export const getStoredState = () => {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch (_err) {
    return null
  }
}

export const persistState = (payload) => {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STATE_KEY, JSON.stringify(payload))
}

export const findStoredIndex = (list, saved) => {
  if (!saved) return -1
  const { trackId, trackSrc, trackTitle } = saved
  return list.findIndex(
    (track) =>
      track?.id === trackId ||
      track?.src === trackSrc ||
      (trackTitle && track?.title === trackTitle)
  )
}
