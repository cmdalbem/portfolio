import React, { useEffect, useRef } from "react";

/* Glow look: tweak these. */
const GLOW_CELL_SIZE = 2; // size of each square pixel, in CSS px (DITHER_CELL_SIZE in LorenzSketch.js is the animation's)
const GLOW_INK = 2; // how dense the glow is: 0.5 is sparse, 2 is heavy
const GLOW_OPACITY = { light: 0.35, dark: 0.45 }; // how strong each pixel's color is
const GLOW_SPREAD = 130; // how far it reaches past the card, in CSS px
const GLOW_OFFSET_Y = 10; // how far it hangs below the card, in CSS px
const GLOW_TEXT_GAP = 3; // empty space kept around the letters of any text nearby, in CSS px
const GLOW_TEXT_FADE = 12; // distance over which it returns to full past that gap, in CSS px
const GLOW_DURATION = 400; // fade in and out, in ms

const PEAK_DENSITY = 0.9; // twice the share of cells filled right at the card's edge

const BAYER_8 = Array.from({ length: 64 }, (_, i) => {
  const x = i % 8;
  const y = i >> 3;
  let v = 0;
  for (let bit = 0; bit < 3; bit++) {
    const bx = (x >> bit) & 1;
    const by = (y >> bit) & 1;
    v |= ((bx ^ by) << (5 - 2 * bit)) | (by << (4 - 2 * bit));
  }
  return (v + 0.5) / 64;
});

const easeOutQuint = (t) => 1 - (1 - t) ** 5;

// Falloff of a blurred box along one axis, sampled at the center of each cell
function boxFalloff(cells, start, end) {
  const sigma = GLOW_SPREAD / 2;
  const blur = (d) => 0.5 * (1 + Math.tanh((d / sigma) * 0.85));
  // Shifted to reach exactly zero at GLOW_SPREAD, so the glow has no visible end
  const rest = blur(-GLOW_SPREAD);
  const edge = (d) => Math.max(0, (blur(d) - rest) / (1 - rest));
  return Float32Array.from({ length: cells }, (_, i) => {
    const p = (i + 0.5) * GLOW_CELL_SIZE;
    return Math.max(0, edge(p - start) + edge(end - p) - 1);
  });
}

/**
 * Ordered-dither glow behind the element in `targetRef`, in a single flat color.
 * It shows while the cursor is over the canvas's parent, which must be positioned.
 * Each cell knows the fade level at which it turns on, so a frame only compares numbers.
 */
export default function DitheredGlow({ targetRef, color }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = canvas.parentElement;
    // Touch screens fire these events on tap, where a glow would get stuck
    if (!window.matchMedia("(hover: hover)").matches) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let level = 0;
    let frame = null;
    let paint = null;

    const fadeTo = (to) => {
      cancelAnimationFrame(frame);
      const from = level;
      const start = performance.now();
      const tick = (now) => {
        const t = still ? 1 : Math.min(1, Math.max(0, now - start) / GLOW_DURATION);
        level = from + (to - from) * easeOutQuint(t);
        paint(level);
        if (t < 1) frame = requestAnimationFrame(tick);
        else if (to === 0) canvas.width = canvas.height = 0;
      };
      frame = requestAnimationFrame(tick);
    };
    const onEnter = () => {
      if (!targetRef.current) return;
      paint = prepare(canvas, targetRef.current, color);
      fadeTo(1);
    };
    const onLeave = () => paint && fadeTo(0);

    area.addEventListener("mouseenter", onEnter);
    area.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("mouseenter", onEnter);
      area.removeEventListener("mouseleave", onLeave);
    };
  }, [targetRef, color]);

  return <canvas ref={canvasRef} width={0} height={0} className="dithered-glow" aria-hidden="true" />;
}

const TEXT_SELECTOR =
  ".project-card--title, .project-card--description, .project-card--date, section > div:first-child > h2, section > div:first-child p";

// How much glow each cell may keep so nearby text stays readable: 0 on the letters, 1 away from them.
// It redraws the words with ever thinner outlines, so the clearing follows the shape of the letters.
function measureTextClearing(left, top, cols, rows) {
  const width = cols * GLOW_CELL_SIZE;
  const height = rows * GLOW_CELL_SIZE;
  const reach = GLOW_TEXT_GAP + GLOW_TEXT_FADE;
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d");

  const words = [];
  const range = document.createRange();
  document.querySelectorAll(TEXT_SELECTOR).forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      ctx.font = window.getComputedStyle(node.parentElement).font;
      for (const match of node.data.matchAll(/\S+/g)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const r = range.getBoundingClientRect();
        const x = r.left - left;
        const y = r.top - top;
        if (x + r.width < -reach || x > width + reach || y + r.height < -reach || y > height + reach) continue;
        words.push({ text: match[0], font: ctx.font, x, y: y + ctx.measureText(match[0]).fontBoundingBoxAscent });
      }
    }
  });

  ctx.scale(1 / GLOW_CELL_SIZE, 1 / GLOW_CELL_SIZE);
  ctx.lineJoin = "round";
  const steps = 8;
  for (let step = 1; step <= steps; step++) {
    const shade = Math.round((255 * step) / steps);
    ctx.fillStyle = ctx.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.lineWidth = Math.max(0.01, 2 * (GLOW_TEXT_GAP + GLOW_TEXT_FADE * (1 - step / steps)));
    for (const word of words) {
      ctx.font = word.font;
      ctx.strokeText(word.text, word.x, word.y);
      ctx.fillText(word.text, word.x, word.y);
    }
  }
  const { data } = ctx.getImageData(0, 0, cols, rows);
  return Float32Array.from({ length: cols * rows }, (_, i) => 1 - data[i * 4] / 255);
}

// Sizes the canvas around the target and returns paint(level), with level from 0 to 1
function prepare(canvas, target, color) {
  const rect = target.getBoundingClientRect();
  const origin = canvas.offsetParent.getBoundingClientRect();
  // Stop at the window's sides, so the canvas never adds horizontal scroll
  const left = Math.max(rect.left - GLOW_SPREAD, 0);
  const right = Math.min(rect.right + GLOW_SPREAD, document.documentElement.clientWidth);
  const top = rect.top - GLOW_SPREAD + GLOW_OFFSET_Y;
  const cols = Math.floor((right - left) / GLOW_CELL_SIZE);
  const rows = Math.ceil((rect.height + 2 * GLOW_SPREAD) / GLOW_CELL_SIZE);

  canvas.width = cols;
  canvas.height = rows;
  canvas.style.width = `${cols * GLOW_CELL_SIZE}px`;
  canvas.style.height = `${rows * GLOW_CELL_SIZE}px`;
  canvas.style.left = `${left - origin.left}px`;
  canvas.style.top = `${top - origin.top}px`;

  const ctx = canvas.getContext("2d");
  const isDark = document.body.classList.contains("dark");
  ctx.globalAlpha = GLOW_OPACITY[isDark ? "dark" : "light"];
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const ink = new Uint32Array(ctx.getImageData(0, 0, 1, 1).data.buffer)[0];

  const peak = PEAK_DENSITY * GLOW_INK;
  const across = boxFalloff(cols, rect.left - left, rect.right - left);
  const down = boxFalloff(rows, GLOW_SPREAD, GLOW_SPREAD + rect.height);
  const clearing = measureTextClearing(left, top, cols, rows);
  const turnsOnAt = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const density = across[x] * down[y] * peak * clearing[y * cols + x];
      // Fade to nothing at the canvas edge
      turnsOnAt[y * cols + x] = BAYER_8[(y % 8) * 8 + (x % 8)] / Math.max(density - 0.012, 1e-6);
    }
  }

  const image = ctx.createImageData(cols, rows);
  const pixels = new Uint32Array(image.data.buffer);
  return (level) => {
    for (let i = 0; i < pixels.length; i++) pixels[i] = level > turnsOnAt[i] ? ink : 0;
    ctx.putImageData(image, 0, 0);
  };
}
