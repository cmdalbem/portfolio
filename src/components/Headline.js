import React, { useEffect, useRef, useState } from 'react'
import { DITHER_WIDTH, READING_TIME, SKIP_FADE, prepareEntrance } from './entrance'

const CELL = 2 // size of each dithered pixel, in CSS px; matches DITHER_CELL_SIZE in LorenzSketch.js
const TILE = 8 * CELL // the 8×8 Bayer pattern
const EDGE = Math.ceil(DITHER_WIDTH / TILE) * TILE

// Same ordered pattern as the attractor's dither shader
function bayer8(x, y) {
  let v = 0
  for (let i = 0; i < 3; i++) {
    const a = (x >> i) & 1
    const b = (y >> i) & 1
    v |= ((a ^ b) << (5 - 2 * i)) | (b << (4 - 2 * i))
  }
  return (v + 0.5) / 64
}

// The words as they wrap on screen: one entry per line, with its text and width
function measureLines(h1) {
  const lines = []
  const range = document.createRange()
  const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    // Lines can also break after a hyphen
    for (const match of node.data.matchAll(/[^\s-]+-?\s*|-\s*/g)) {
      range.setStart(node, match.index)
      range.setEnd(node, match.index + match[0].trimEnd().length)
      const box = range.getBoundingClientRect()
      let line = lines[lines.length - 1]
      if (!line || box.top > line.top + box.height / 2) {
        line = { top: box.top, left: box.left, text: '' }
        lines.push(line)
      }
      line.text += match[0]
      line.width = box.right - line.left
    }
  }
  return lines
}

// A long mask: solid on the left, clear on the right, and a dithered edge in between.
// Sliding it by whole tiles moves the edge along the line while every pixel stays on the grid.
function createSweep(width) {
  const solid = (Math.ceil(width / TILE) + 1) * TILE
  const canvas = document.createElement('canvas')
  canvas.width = (2 * solid + EDGE) / CELL
  canvas.height = 8
  const context = canvas.getContext('2d')
  const start = solid / CELL
  const edge = EDGE / CELL
  context.fillRect(0, 0, start, 8)
  for (let x = 0; x < edge; x++) {
    for (let y = 0; y < 8; y++) {
      if (bayer8(x & 7, y) < 1 - (x + 0.5) / edge) context.fillRect(start + x, y, 1, 1)
    }
  }
  const image = `url(${canvas.toDataURL()})`
  const size = `${canvas.width * CELL}px ${TILE}px`
  const distance = solid + EDGE
  return {
    distance,
    style: {
      WebkitMaskImage: image,
      maskImage: image,
      WebkitMaskSize: size,
      maskSize: size,
      WebkitMaskRepeat: 'repeat-y',
      maskRepeat: 'repeat-y',
      WebkitMaskPosition: `${-distance}px 0`,
      maskPosition: `${-distance}px 0`,
      imageRendering: 'pixelated',
    },
  }
}

/** Homepage headline. During the entrance it dithers in from the first letter to the last. */
export default function Headline({ rows, className = '' }) {
  const ref = useRef(null)
  const sweeps = useRef([]) // one animation per line, while dithering in
  const [isRevealed, setIsRevealed] = useState(false)
  const [lines, setLines] = useState(null) // only while dithering in

  useEffect(() => {
    prepareEntrance({
      read: () => {
        if (!ref.current) return
        const measured = measureLines(ref.current)
        const length = measured.reduce((sum, line) => sum + line.width, 0) + EDGE
        const speed = length / (READING_TIME * 1000)
        let start = 0
        setLines(
          measured.map(({ text, width }) => {
            const sweep = createSweep(width)
            const line = { text, style: sweep.style, distance: sweep.distance, delay: start / speed, duration: sweep.distance / speed }
            start += width
            return line
          })
        )
        setIsRevealed(true)
      },
      skip: () => {
        if (sweeps.current.length) {
          // Already dithering in: speed up what is left, so it ends in time
          const left = Math.max(...sweeps.current.map((a) => a.effect.getComputedTiming().endTime - a.currentTime))
          sweeps.current.forEach((a) => a.updatePlaybackRate(Math.max(1, left / (SKIP_FADE * 1000))))
        } else {
          ref.current?.animate([{ opacity: 0 }, {}], { duration: SKIP_FADE * 1000, easing: 'ease-out' })
        }
      },
      done: () => {
        setLines(null)
        setIsRevealed(true)
      },
    })
  }, [])

  useEffect(() => {
    if (!lines || !ref.current) return
    const animations = lines.map(({ distance, delay, duration }, i) =>
      ref.current.children[i].animate(
        [
          { webkitMaskPosition: `${-distance}px 0`, maskPosition: `${-distance}px 0` },
          { webkitMaskPosition: '0 0', maskPosition: '0 0' },
        ],
        { delay, duration, fill: 'both', easing: `steps(${distance / TILE})` }
      )
    )
    sweeps.current = animations
    return () => {
      sweeps.current = []
      animations.forEach((animation) => animation.cancel())
    }
  }, [lines])

  return (
    <h1 ref={ref} className={`headline ${isRevealed ? 'headline--revealed' : ''} ${className}`}>
      {lines
        ? lines.map(({ text, style }, i) => (
            <span key={`line-${i}`} className="headline__line" style={style}>{text}</span>
          ))
        : rows.map((row, i) => (
            <span key={`row-${i}`} className="headline__row">{row}{i < rows.length - 1 ? ' ' : ''}</span>
          ))}
    </h1>
  )
}
