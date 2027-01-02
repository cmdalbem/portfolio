import React from 'react'
import { getImage, getSrc, getSrcSet } from 'gatsby-plugin-image'

/** Small cover shown inside a sentence. Its height follows the text (see layout.css). */
export default function BioThumbnail({ image }) {
  const { width, height } = getImage(image)
  return <img src={getSrc(image)} srcSet={getSrcSet(image)} sizes={`${width}px`} width={width} height={height} alt="" />
}
