import React from 'react'

const CoverageLogos = ({ items }) => {
  if (!items || !items.map) {
    return null
  }

  const fitRow = img => {
    if (!img || !img.naturalHeight || !img.parentElement) {
      return
    }
    img.parentElement.style.flexGrow = img.naturalWidth / img.naturalHeight
    img.parentElement.style.flexBasis = '0px'
  }

  return (
    <div className="coverage-logos flex w-100 items-center">
      {items.map(item => {
        const img = (
          <img
            src={item.src}
            alt={item.name}
            className="db w-100 h-auto o-50"
            ref={fitRow}
            onLoad={e => fitRow(e.currentTarget)}
          />
        )
        const itemClass = "flex-auto"
        if (!item.href) {
          return (
            <span key={item.name} className={itemClass}>
              {img}
            </span>
          )
        }
        return (
          <a
            key={item.name}
            className={`${itemClass} link`}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.name}
          >
            {img}
          </a>
        )
      })}
    </div>
  )
}

export default CoverageLogos
