/**
 * First-load entrance of the homepage: the attractor starts alone in full chaos, the headline
 * dithers in over it in reading order, then the top bar and About me fade up.
 *
 * It plays once per full page load of the homepage. A real scroll, a click or a key press brings
 * in whatever is still missing right away, and it is skipped for reduced motion. Its styles are
 * under "Entrance" in layout.css.
 */

/* Tweak these. Times are in seconds. */
export const ATTRACTOR_LEAD = 1.5 // how long the attractor has the page to itself; 0 starts both together
export const READING_TIME = 2.4 // how long the headline takes, from first letter to last
export const DITHER_WIDTH = 960 // how much of the sentence is dithering at any moment, in px
export const LOG_DELAY = 2.5 // from the end of the headline until the console log starts printing
export const SKIP_FADE = 0.3 // how quickly the rest comes in when the visitor skips the entrance
const SKIP_SCROLL = 80 // shorter scrolls than this, in px, are taken for accidental nudges
const ATTRACTOR_FADE = 0.6
const ATTRACTOR_MAX_WAIT = 1 // on a slow connection, start without the attractor after this long
const INTERFACE_TIME = 0.8 // keep in sync with the durations in layout.css

const HEADLINE_END = ATTRACTOR_LEAD + READING_TIME
const INTERFACE = '#header, .dot-grid, .entrance-rise'
const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']

// Runs in <head> (see gatsby-ssr.js), so the page never flashes before it is hidden.
// If the site's JavaScript fails to load, the page shows itself after 5 seconds.
export const ENTRANCE_SCRIPT = `(function(){try{
if(location.pathname!=='/'||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var c=document.documentElement.classList;c.add('entrance');
window.__entranceFailsafe=setTimeout(function(){c.remove('entrance')},5000);
}catch(e){}})()`

let hasEntrance = false
let startedAt = null
let attractorAt = null // when the attractor drew its first frame
let skipped = null // when the visitor skipped, and how far the headline was
let finished = false
let starting = false
let onStart = []
let onSkip = []
let onFinish = []
let timers = []

const root = () => document.documentElement
const clamp = (n) => Math.min(1, Math.max(0, n))
const elapsed = () => (startedAt === null ? 0 : (performance.now() - startedAt) / 1000)

export const isEntrancePlaying = () =>
  typeof document !== 'undefined' && !finished && root().classList.contains('entrance')

function begin() {
  if (startedAt !== null || !isEntrancePlaying()) return
  startedAt = performance.now()
  if (window.scrollY > SKIP_SCROLL) {
    // The browser restored an earlier scroll position
    finishEntrance()
  } else {
    root().style.setProperty('--entrance-end', `${HEADLINE_END}s`)
    root().classList.add('entrance--playing')
    timers.push(setTimeout(finishEntrance, (HEADLINE_END + INTERFACE_TIME) * 1000 + 100))
  }
  onStart.forEach((callback) => callback())
  onStart = []
}

/** Called when the attractor draws its first frame. */
export function startEntrance() {
  if (hasEntrance && attractorAt === null) attractorAt = performance.now()
  start()
}

// In a background tab, waits until the page is seen
function start() {
  if (starting || !isEntrancePlaying()) return
  starting = true
  if (!document.hidden) {
    begin()
    return
  }
  const onVisible = () => {
    if (document.hidden) return
    document.removeEventListener('visibilitychange', onVisible)
    begin()
  }
  document.addEventListener('visibilitychange', onVisible)
}

function onScroll() {
  if (window.scrollY > SKIP_SCROLL) skipEntrance()
}

function onKeyDown(event) {
  if (!MODIFIER_KEYS.includes(event.key)) skipEntrance()
}

// Brings in whatever is still missing, from wherever it is now
function skipEntrance() {
  if (finished) return
  const elements = [...document.querySelectorAll(INTERFACE)]
  const from = elements.map((element) => {
    const { opacity, transform } = getComputedStyle(element)
    return { opacity, transform }
  })
  skipped = { at: performance.now(), progress: headlineProgress() }
  release()
  const timing = { duration: SKIP_FADE * 1000, easing: 'ease-out' }
  elements.forEach((element, i) => element.animate([from[i], {}], timing))
  onSkip.forEach((callback) => callback())
  setTimeout(finish, SKIP_FADE * 1000)
}

function finishEntrance() {
  if (finished) return
  release()
  finish()
}

// Hands the page back to its normal styles
function release() {
  finished = true
  timers.forEach(clearTimeout)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('click', skipEntrance)
  window.removeEventListener('keydown', onKeyDown)
  root().classList.remove('entrance', 'entrance--playing')
  root().style.removeProperty('--entrance-end')
  if (startedAt === null) {
    startedAt = performance.now()
    onStart.forEach((callback) => callback())
    onStart = []
  }
}

function finish() {
  onFinish.forEach((callback) => callback())
  onFinish = []
}

/**
 * Called once by the headline. Runs `read` when the headline should start, `skip` when it has
 * to come in within SKIP_FADE, and `done` when all is over.
 */
export function prepareEntrance({ read, skip, done }) {
  if (!isEntrancePlaying()) return
  hasEntrance = true
  clearTimeout(window.__entranceFailsafe)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('click', skipEntrance)
  window.addEventListener('keydown', onKeyDown)
  onStart.push(() => {
    if (!finished) timers.push(setTimeout(read, ATTRACTOR_LEAD * 1000))
  })
  onSkip.push(skip)
  onFinish.push(done)
  timers.push(setTimeout(start, ATTRACTOR_MAX_WAIT * 1000))
}

/** Share of the attractor's ink to draw, 0 to 1. */
export function attractorInk() {
  return attractorAt === null ? 1 : clamp((performance.now() - attractorAt) / 1000 / ATTRACTOR_FADE)
}

/** How far the headline has come in, 0 to 1. The ink behind it thins out by this much. */
export function headlineProgress() {
  if (skipped) {
    const faded = clamp((performance.now() - skipped.at) / 1000 / SKIP_FADE)
    return skipped.progress + (1 - skipped.progress) * faded
  }
  return isEntrancePlaying() ? clamp((elapsed() - ATTRACTOR_LEAD) / READING_TIME) : 1
}

/** Runs the callback when the console log should start printing. Returns a cancel function. */
export function whenLogStarts(callback) {
  if (!isEntrancePlaying()) {
    callback()
    return () => {}
  }
  let timer
  let cancelled = false
  const schedule = () => {
    if (!cancelled) timer = setTimeout(callback, (HEADLINE_END + LOG_DELAY - elapsed()) * 1000)
  }
  if (startedAt === null) onStart.push(schedule)
  else schedule()
  return () => {
    cancelled = true
    clearTimeout(timer)
  }
}
