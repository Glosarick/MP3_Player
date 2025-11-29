import PropTypes from 'prop-types'
import { formatTime } from '../hooks/useAudioPlayer'
import { PlayIcon as PlayGlyph, TrashIcon } from '../icons'
import './Playlist.css'

const TrackPlayIcon = ({ active, playing }) => {
  if (active && playing) {
    return (
      <span className="eq-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    )
  }

  return <PlayGlyph className="play-icon" />
}

TrackPlayIcon.propTypes = {
  active: PropTypes.bool.isRequired,
  playing: PropTypes.bool.isRequired,
}

const PlaylistTrack = ({ track, index, isActive, isPlaying, onSelect, onRemove }) => {
  const metaPieces = [track.artist, track.album, track.duration ? formatTime(track.duration) : '']
    .filter(Boolean)
  const meta = metaPieces.join(' - ')

  const handleKey = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(index)
    }
  }

  const classes = [
    'playlist-item',
    isActive ? 'active' : '',
    isActive && isPlaying ? 'playing' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      role="button"
      tabIndex={0}
      className={classes}
      onClick={() => onSelect(index)}
      onKeyDown={handleKey}
    >
      <div className="playlist-item__left">
        <TrackPlayIcon active={isActive} playing={isPlaying} />
        <div className="playlist-item__text">
          <span className="playlist-item__title">{track.title}</span>
          {meta ? <span className="playlist-item__meta">{meta}</span> : null}
        </div>
      </div>
      <button
        type="button"
        className="playlist-item__action"
        aria-label={`Eliminar ${track.title}`}
        onClick={(event) => {
          event.stopPropagation()
          onRemove(index)
        }}
      >
        <TrashIcon width={16} height={16} />
      </button>
    </div>
  )
}

PlaylistTrack.propTypes = {
  track: PropTypes.shape({
    title: PropTypes.string.isRequired,
    artist: PropTypes.string,
    album: PropTypes.string,
    duration: PropTypes.number,
  }).isRequired,
  index: PropTypes.number.isRequired,
  isActive: PropTypes.bool.isRequired,
  isPlaying: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
}

export const Playlist = ({ tracks, currentIndex, isPlaying, onSelect, onRemove }) => (
  <div className="playlist">
    {tracks.map((track, index) => (
      <PlaylistTrack
        key={track.id || track.title}
        track={track}
        index={index}
        isActive={index === currentIndex}
        isPlaying={isPlaying}
        onSelect={onSelect}
        onRemove={onRemove}
      />
    ))}
  </div>
)

Playlist.propTypes = {
  tracks: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      title: PropTypes.string.isRequired,
      artist: PropTypes.string,
      duration: PropTypes.number,
      src: PropTypes.string.isRequired,
    })
  ).isRequired,
  currentIndex: PropTypes.number.isRequired,
  isPlaying: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
}

export default Playlist
