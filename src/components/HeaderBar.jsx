import PropTypes from 'prop-types'
import { AddSongIcon } from '../icons'
import './HeaderBar.css'

export const HeaderBar = ({ title, trackCount, onAddClick, fileInputRef, onFilesSelected }) => (
  <header className="header">
    <h1 className="title">{title}</h1>
    <div className="header-actions">
      <span className="muted count-label">{trackCount} tracks</span>
      <button
        type="button"
        className="add-button"
        aria-label="Agregar pista"
        onClick={onAddClick}
      >
        <AddSongIcon className="add-icon" />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp3,audio/mpeg"
        multiple
        className="hidden-file-input"
        onChange={onFilesSelected}
      />
    </div>
  </header>
)

HeaderBar.propTypes = {
  title: PropTypes.string.isRequired,
  trackCount: PropTypes.number.isRequired,
  onAddClick: PropTypes.func.isRequired,
  fileInputRef: PropTypes.shape({
    current: PropTypes.instanceOf(Element),
  }).isRequired,
  onFilesSelected: PropTypes.func.isRequired,
}

export default HeaderBar
