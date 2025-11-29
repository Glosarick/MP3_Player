import { useCallback, useEffect, useRef, useState } from 'react'
import { buildShuffleQueue, takeNextShuffle } from './audioShuffle'
import { findStoredIndex, getStoredState, getStoredVolume, persistState, VOLUME_KEY } from './audioStorage'
import { clamp } from './audioUtils'

export const useAudioPlayer = (playlist = []) => {
  const trackCount = playlist.length
  const audioRef = useRef(null)
  const savedStateRef = useRef(getStoredState())
  const initialVolume = getStoredVolume()
  const initialTime =
    savedStateRef.current?.time && Number.isFinite(savedStateRef.current.time)
      ? savedStateRef.current.time
      : 0
  const initialIndex = (() => {
    if (!trackCount) return -1
    const storedIndex = findStoredIndex(playlist, savedStateRef.current)
    if (storedIndex !== -1) return storedIndex
    return 0
  })()
  const initialMode = savedStateRef.current?.playMode === 'shuffle' ? 'shuffle' : 'linear'

  const volumeRef = useRef(initialVolume)
  const isPlayingRef = useRef(false)
  const previousPlaylistRef = useRef(playlist)
  const shouldAutoplayRef = useRef(false)
  const shuffleQueueRef = useRef([])
  const pendingSeekRef = useRef(initialTime || 0)

  const [playMode, setPlayMode] = useState(initialMode)
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(initialTime)
  const [volume, setVolume] = useState(initialVolume)

  const activeTrack = currentIndex >= 0 && trackCount ? playlist[currentIndex] : undefined

  const buildQueue = useCallback((length, excludeIndex) => buildShuffleQueue(length, excludeIndex), [])

  const nextShuffleIndex = useCallback(
    (current, length) => takeNextShuffle(current, length, shuffleQueueRef, buildQueue),
    [buildQueue]
  )

  const updateIndex = useCallback(
    (updater) => {
      if (!trackCount) return
      pendingSeekRef.current = 0
      setCurrentIndex((prev) => updater(prev, trackCount))
      setCurrentTime(0)
      if (!shouldAutoplayRef.current) {
        shouldAutoplayRef.current = isPlayingRef.current
      }
    },
    [trackCount]
  )

  const next = useCallback(() => {
    updateIndex((prev, count) =>
      playMode === 'shuffle' ? nextShuffleIndex(prev, count) : (prev + 1) % count
    )
  }, [nextShuffleIndex, playMode, updateIndex])

  const previous = useCallback(() => {
    updateIndex((prev, count) =>
      playMode === 'shuffle'
        ? nextShuffleIndex(prev, count)
        : prev === 0
            ? count - 1
            : (prev - 1 + count) % count
    )
  }, [nextShuffleIndex, playMode, updateIndex])

  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      await audio.play()
      setIsPlaying(true)
    } catch (err) {
      setIsPlaying(false)
    }
  }, [])

  const pause = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
  }, [])

  const togglePlay = useCallback(() => {
    if (!trackCount) return
    if (currentIndex < 0) {
      setCurrentIndex(0)
      setCurrentTime(0)
      pendingSeekRef.current = 0
      shouldAutoplayRef.current = true
      isPlayingRef.current = true
      setIsPlaying(true)
      shuffleQueueRef.current = buildQueue(trackCount, 0)
      return
    }
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }, [buildQueue, currentIndex, isPlaying, pause, play, trackCount])

  const seek = useCallback(
    (timeInSeconds) => {
      const audio = audioRef.current
      if (!audio || Number.isNaN(timeInSeconds)) return
      const target = clamp(timeInSeconds, 0, duration || audio.duration || 0)
      audio.currentTime = target
      setCurrentTime(target)
    },
    [duration]
  )

  const changeVolume = useCallback((value) => {
    const nextVolume = clamp(value, 0, 1)
    setVolume(nextVolume)
    volumeRef.current = nextVolume
    const audio = audioRef.current
    if (audio) {
      audio.volume = nextVolume
    }
  }, [])

  const selectTrack = useCallback(
    (index) => {
      if (index < 0 || index >= trackCount) return
      if (index === currentIndex) {
        shouldAutoplayRef.current = true
        isPlayingRef.current = true
        if (isPlaying) {
          pause()
        } else {
          play()
        }
        return
      }
      shouldAutoplayRef.current = true
      isPlayingRef.current = true
      setCurrentIndex(index)
      setCurrentTime(0)
      pendingSeekRef.current = 0
      setIsPlaying(true)
      shuffleQueueRef.current = buildQueue(trackCount, index)
    },
    [buildQueue, currentIndex, isPlaying, pause, play, trackCount]
  )

  const togglePlayMode = useCallback(() => {
    setPlayMode((mode) => (mode === 'linear' ? 'shuffle' : 'linear'))
    shuffleQueueRef.current = buildQueue(trackCount, currentIndex)
  }, [buildQueue, currentIndex, trackCount])

  useEffect(() => {
    const prevList = previousPlaylistRef.current

    if (!trackCount) {
      pause()
      setCurrentIndex(-1)
      setCurrentTime(0)
      setDuration(0)
      previousPlaylistRef.current = playlist
      return
    }

    const prevActive = prevList[currentIndex]
    if (prevActive) {
      const matchIndex = playlist.findIndex(
        (track) =>
          track.id === prevActive.id ||
          track.src === prevActive.src ||
          track.title === prevActive.title
      )
      if (matchIndex !== -1) {
        setCurrentIndex(matchIndex)
        previousPlaylistRef.current = playlist
        return
      }
    }

    if (currentIndex >= trackCount) {
      setCurrentIndex(Math.max(0, trackCount - 1))
      setCurrentTime(0)
    }
    previousPlaylistRef.current = playlist
    shuffleQueueRef.current = buildQueue(trackCount, currentIndex)
  }, [buildQueue, playlist, currentIndex, pause, trackCount])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !activeTrack) return
    setDuration(0)
    audio.src = activeTrack.src
    audio.load()
    if (!pendingSeekRef.current) {
      setCurrentTime(0)
    }
    audio.volume = volumeRef.current
    if (shouldAutoplayRef.current || isPlayingRef.current) {
      play()
    }
    shouldAutoplayRef.current = false
  }, [activeTrack, play])

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0)
    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0)
      const pending = pendingSeekRef.current
      if (Number.isFinite(pending) && pending > 0) {
        const target = clamp(pending, 0, audio.duration || pending)
        audio.currentTime = target
        setCurrentTime(target)
        pendingSeekRef.current = null
      }
    }
    const handlePause = () => setIsPlaying(false)
    const handlePlay = () => setIsPlaying(true)
    const handleEnded = () => {
      if (!playlist.length) return
      shouldAutoplayRef.current = true
      isPlayingRef.current = true
      if (playlist.length > 1) {
        next()
      } else {
        setIsPlaying(false)
        setCurrentTime(0)
      }
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [next, trackCount])

  useEffect(() => {
    const audio = audioRef.current
    if (audio) {
      audio.volume = volume
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VOLUME_KEY, String(volume))
    }
  }, [volume])

  useEffect(() => {
    if (typeof localStorage === 'undefined') return
    const track = currentIndex >= 0 && trackCount ? playlist[currentIndex] : null
    const payload = {
      trackId: track?.id ?? null,
      trackSrc: track?.src ?? null,
      trackTitle: track?.title ?? '',
      time: currentTime || 0,
      playMode,
    }
    persistState(payload)
  }, [currentIndex, currentTime, playMode, playlist, trackCount])

  return {
    audioRef,
    activeTrack,
    currentIndex,
    isPlaying,
    duration,
    currentTime,
    volume,
    play,
    pause,
    togglePlay,
    seek,
    changeVolume,
    next,
    previous,
    selectTrack,
    playMode,
    togglePlayMode,
  }
}

export { formatTime } from './audioUtils'
