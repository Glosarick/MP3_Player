import PropTypes from 'prop-types'
import { useState } from 'react'
import './DropZone.css'

export const DropZone = ({ children, onFilesDrop }) => {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    event.dataTransfer.dropEffect = 'copy'
    setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)

    const files = Array.from(event.dataTransfer?.files || [])
    if (files.length) onFilesDrop(files)
  }

  return (
    <div
      className={`player-panel ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
    </div>
  )
}

DropZone.propTypes = {
  children: PropTypes.node.isRequired,
  onFilesDrop: PropTypes.func.isRequired,
}

export default DropZone
