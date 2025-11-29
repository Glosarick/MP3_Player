import PropTypes from 'prop-types'
import { formatTime } from '../hooks/useAudioPlayer'
import { MuteIcon, NextIcon, PauseIcon, PlayIcon, PreviousIcon, VolumeIcon } from '../icons'
import './TransportBar.css'

const IconButton = ({ label, onClick, children, className = '' }) => (
  <button
    type="button"
    className={`icon-button ${className}`.trim()}
    onClick={onClick}
    aria-label={label}
  >
    {children}
  </button>
)

IconButton.propTypes = {
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
}

IconButton.defaultProps = {
  className: '',
}

const VolumeControl = ({ volume, onVolumeChange }) => {
  const volumeProgress = Math.min(100, Math.max(0, volume * 100))
  const isMuted = volume <= 0.001

  return (
    <div className="volume-control">
      {isMuted ? <MuteIcon className="volume-icon" /> : <VolumeIcon className="volume-icon" />}
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        className="range-input"
        style={{ '--progress': `${volumeProgress}%` }}
        aria-label="Control de volumen"
        onChange={(event) => onVolumeChange(parseFloat(event.target.value))}
      />
    </div>
  )
}

VolumeControl.propTypes = {
  volume: PropTypes.number.isRequired,
  onVolumeChange: PropTypes.func.isRequired,
}

export const TransportBar = ({
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  currentTime,
  duration,
  onSeek,
  title,
  volume,
  onVolumeChange,
  playMode,
  onToggleMode,
}) => {
  const progress =
    duration && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="transport">
      <div className="transport__layout">
        <div className="transport__buttons">
          <IconButton label="Pista anterior" onClick={onPrev}>
            <PreviousIcon />
          </IconButton>
          <IconButton
            label={isPlaying ? 'Pausar' : 'Reproducir'}
            onClick={onTogglePlay}
            className="play-toggle"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </IconButton>
          <IconButton label="Pista siguiente" onClick={onNext}>
            <NextIcon />
          </IconButton>
          <IconButton label="Modo aleatorio" onClick={onToggleMode}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`shuffle-icon ${playMode === 'shuffle' ? 'active' : ''}`}
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M18 4l3 3l-3 3" />
              <path d="M18 20l3 -3l-3 -3" />
              <path d="M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5" />
              <path d="M21 7h-5a4.978 4.978 0 0 0 -3 1m-4 8a4.984 4.984 0 0 1 -3 1h-3" />
            </svg>
          </IconButton>
        </div>

        <div className="transport__middle">
          <div className="now-playing-text">{title || 'Selecciona una pista'}</div>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Number.isNaN(currentTime) ? 0 : currentTime}
            className="range-input progress-input"
            style={{ '--progress': `${progress}%` }}
            onChange={(event) => onSeek(parseFloat(event.target.value))}
            aria-label="Barra de progreso"
          />
          <div className="transport__timecode">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
        </div>

        <VolumeControl volume={volume} onVolumeChange={onVolumeChange} />
      </div>
    </div>
  )
}

TransportBar.propTypes = {
  isPlaying: PropTypes.bool.isRequired,
  onTogglePlay: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  currentTime: PropTypes.number.isRequired,
  duration: PropTypes.number.isRequired,
  onSeek: PropTypes.func.isRequired,
  title: PropTypes.string,
  volume: PropTypes.number.isRequired,
  onVolumeChange: PropTypes.func.isRequired,
  playMode: PropTypes.oneOf(['linear', 'shuffle']).isRequired,
  onToggleMode: PropTypes.func.isRequired,
}

TransportBar.defaultProps = {
  title: '',
}

export default TransportBar
