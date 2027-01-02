import React, { useEffect, useRef, useState } from 'react'

/** Fades its content up when it scrolls into view. Content already on screen at load stays put. */
export default function Appear({ children }) {
  const ref = useRef(null)
  const [state, setState] = useState('')

  useEffect(() => {
    const el = ref.current
    if (el.getBoundingClientRect().top < window.innerHeight) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setState('appear--waiting')
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      setState('appear--in')
      observer.disconnect()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={state}>{children}</div>
}
