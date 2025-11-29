import { useCallback, useMemo, useRef, useState } from 'react'
import './App.css'
import DropZone from './components/DropZone'
import HeaderBar from './components/HeaderBar'
import Playlist from './components/Playlist'
import TransportBar from './components/TransportBar'
import { useAudioPlayer } from './hooks/useAudioPlayer'

const audioModules = import.meta.glob('./assets/audio/**/*.mp3', {
  eager: true,
  import: 'default',
})

const publicAudioModules = import.meta.glob('../public/audio/**/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
})

const stripExt = (value) => value.replace(/\.mp3$/i, '')
const decodeName = (value) => decodeURIComponent(value || '').trim()

const buildPlaylist = (entries) =>
  entries.map(([path, url], index) => {
    const fileName = path.split('/').pop() || `track-${index + 1}.mp3`
    const rawTitle = decodeName(stripExt(fileName))
    const afterAudio = path.split('/audio/')[1] || ''
    const parts = afterAudio.split('/').filter(Boolean)
    parts.pop()
    const [artistPart, albumPart] = parts
    const artist = artistPart ? decodeName(artistPart) : 'Audio'
    const album = albumPart ? decodeName(albumPart) : ''
    return {
      id: path,
      title: rawTitle,
      artist,
      album,
      src: url,
    }
  })

const dedupeTracks = (tracks) => {
  const seen = new Set()
  return tracks.filter((track) => {
    const key = `${track.artist.toLowerCase()}-${track.title.toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function App() {
  const initialPlaylist = useMemo(() => {
    const localEntries = Object.entries(audioModules)
    const publicEntries = Object.entries(publicAudioModules)

    const combined = dedupeTracks([
      ...buildPlaylist(localEntries),
      ...buildPlaylist(publicEntries),
    ])

    return combined.sort((a, b) => a.title.localeCompare(b.title))
  }, [])

  const [playlist, setPlaylist] = useState(initialPlaylist)
  const fileInputRef = useRef(null)

  const addTracksFromFiles = useCallback(
    (files) => {
      if (!files.length) return
      const existingTitles = new Set(playlist.map((track) => track.title.toLowerCase()))
      const newTracks = files
        .filter((file) => file.type === 'audio/mpeg' || file.name.toLowerCase().endsWith('.mp3'))
        .map((file, idx) => {
          const objectUrl = URL.createObjectURL(file)
          const title = stripExt(file.name)
          return {
            id: `upload-${Date.now()}-${idx}-${file.name}`,
            title,
            artist: 'Upload',
            src: objectUrl,
            objectUrl,
          }
        })
        .filter((track) => !existingTitles.has(track.title.toLowerCase()))

      if (newTracks.length) {
        setPlaylist((prev) => [...prev, ...newTracks])
      }
    },
    [playlist]
  )

  const handleRemove = (index) => {
    setPlaylist((prev) => {
      const track = prev[index]
      if (track?.objectUrl) URL.revokeObjectURL(track.objectUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleAddClick = () => {
    fileInputRef.current?.click()
  }

  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || [])
    addTracksFromFiles(files)
    event.target.value = ''
  }

  const {
    audioRef,
    activeTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    next,
    previous,
    seek,
    changeVolume,
    selectTrack,
    playMode,
    togglePlayMode,
  } = useAudioPlayer(playlist)

  const nowPlayingTitle = activeTrack
    ? [activeTrack.artist, activeTrack.title].filter(Boolean).join(' - ')
    : ''

  return (
    <div className="app-shell">
      <HeaderBar
        title="DASC UABCS - MP3 Player"
        trackCount={playlist.length}
        onAddClick={handleAddClick}
        fileInputRef={fileInputRef}
        onFilesSelected={handleFilesSelected}
      />

      <DropZone onFilesDrop={addTracksFromFiles}>
        {playlist.length ? (
          <Playlist
            tracks={playlist}
            currentIndex={currentIndex}
            isPlaying={isPlaying}
            onSelect={selectTrack}
            onRemove={handleRemove}
          />
        ) : (
          <div className="empty-state">
            No hay canciones disponibles. Arrastra tus MP3 o usa el boton "+" para agregarlas.
          </div>
        )}
      </DropZone>

      <TransportBar
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onPrev={previous}
        onNext={next}
        currentTime={currentTime}
        duration={duration}
        onSeek={seek}
        title={nowPlayingTitle}
        volume={volume}
        onVolumeChange={changeVolume}
        playMode={playMode}
        onToggleMode={togglePlayMode}
      />

      <audio
        ref={audioRef}
        preload="metadata"
        className="hidden-audio"
        aria-hidden="true"
        controls={false}
      />
    </div>
  )
}

export default App
