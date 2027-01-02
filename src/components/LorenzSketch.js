import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { attractorInk, headlineProgress, startEntrance } from "./entrance";

/* Dither look: tweak these. */
const DITHER_CELL_SIZE = 2; // size of each square pixel, in CSS px
const DITHER_INK = .5; // how much ink the lines lay down: 0.5 is sparse, 2 is heavy
const DITHER_TEXT_INK = 0.22; // share of the ink kept behind the headline; 1 turns the thinning off
const DITHER_FADE_LENGTH = 0.5; // the bottom dissolves over this share of the window height
const DITHER_FADE_OVERLAP = 160; // how far past the start of the About me text it ends, in CSS px
const DITHER_CURSOR_EFFECT = false; // true turns the dither back into lines around the cursor
const DITHER_CURSOR_RADIUS = 150; // size of that effect, in CSS px
// Inks from sparse to dense. The console log text uses the densest one.
const DITHER_COLORS = {
  light: ["#FFCC99", "#FF8559", "#ED4934"],
  dark: ["#7A3414", "#E8661F", "#FFD0A0"],
};

/**
 * Lorenz attractor – port of the original P5 sketch to GPU shaders.
 *
 * ORIGINAL P5 BEHAVIOR (kept in sync):
 * - Lorenz: dx = σ(y−x), dy = x(ρ−z)−y, dz = xy−βz; one step dt = stepSpeed, 15 steps/frame.
 * - Trail: prev[] = [oldest … newest]; each frame push(current), shift if > tailSize.
 * - Draw: trails add up in an offscreen buffer that counts lines per pixel. That count is averaged
 *   inside each dither cell, then an 8×8 Bayer pattern turns it into three flat inks.
 * - Vertex order: newest first (head), then backwards to oldest (tail). Adaptive R step in P5 (we draw all segments).
 * - Camera: perspective(π/4), camera(0,0,70); rotateY(frame/2000−π/10), rotateX(frame/1000); translate(10,0,−20).
 * - Initial positions: random in [-20,20]³. Inject: every 60 frames after 350, replace one point with random in [-100,100]³.
 */
const SIGMA = 10;
const RHO = 28;
const BETA = 8 / 3;
const STEP_SPEED = 0.00005;
const CALC_ITERATIONS = 8;
const NUM_POINTS = 300;
const TAIL_SIZE = 500;
const ROTATION_SPEED = 0.1;
const INJECT_INTERVAL = 60;
const INJECT_START_FRAME = 300;

// Shader: one Lorenz step per fragment (state texture: numPoints × 1)
const lorenzVertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const lorenzFragmentShader = `
  uniform sampler2D uState;
  uniform float uSigma;
  uniform float uRho;
  uniform float uBeta;
  uniform float uDt;
  uniform int uSteps;
  uniform float uNumPoints;

  void main() {
    vec2 uv = gl_FragCoord.xy / vec2(uNumPoints, 1.0);
    vec4 s = texture2D(uState, uv);
    float x = s.x, y = s.y, z = s.z;

    float dt = uDt / float(uSteps);
    for (int i = 0; i < 15; i++) {
      if (i >= uSteps) break;
      float dx = uSigma * (y - x);
      float dy = x * (uRho - z) - y;
      float dz = x * y - uBeta * z;
      x += dt * dx;
      y += dt * dy;
      z += dt * dz;
    }

    gl_FragColor = vec4(x, y, z, 1.0);
  }
`;

// Shader: update trail (shift and add new head from state)
const trailVertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const copyFragmentShader = `
  uniform sampler2D uSource;
  uniform vec2 uSize;

  void main() {
    vec2 uv = gl_FragCoord.xy / uSize;
    gl_FragColor = texture2D(uSource, uv);
  }
`;

// Inject: copy state but replace one pixel with new random position
const injectVertexShader = `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const injectFragmentShader = `
  uniform sampler2D uState;
  uniform float uNumPoints;
  uniform float uInjectIndex;
  uniform vec3 uInjectPos;

  void main() {
    float i = gl_FragCoord.x;
    vec2 uv = gl_FragCoord.xy / vec2(uNumPoints, 1.0);
    if (i >= uInjectIndex && i < uInjectIndex + 1.0) {
      gl_FragColor = vec4(uInjectPos, 1.0);
    } else {
      gl_FragColor = texture2D(uState, uv);
    }
  }
`;

const resetTrailFragmentShader = `
  uniform sampler2D uTrail;
  uniform float uNumPoints;
  uniform float uTrailHeight;
  uniform float uInjectIndex;
  uniform vec3 uInjectPos;

  void main() {
    float i = gl_FragCoord.x;
    vec2 uv = gl_FragCoord.xy / vec2(uNumPoints, uTrailHeight);
    if (i >= uInjectIndex && i < uInjectIndex + 1.0) {
      gl_FragColor = vec4(uInjectPos, 1.0);
    } else {
      gl_FragColor = texture2D(uTrail, uv);
    }
  }
`;

const trailFragmentShader = `
  uniform sampler2D uState;
  uniform sampler2D uTrail;
  uniform float uNumPoints;
  uniform float uTrailHeight;

  void main() {
    float i = gl_FragCoord.x;
    float j = gl_FragCoord.y;
    float uStateSample = i / uNumPoints;
    float uCoord = i / uNumPoints;
    float vCoord = (j + 1.0) / uTrailHeight;
    if (j >= uTrailHeight - 1.0) {
      gl_FragColor = texture2D(uState, vec2(uStateSample, 0.5));
    } else {
      gl_FragColor = texture2D(uTrail, vec2(uCoord, vCoord));
    }
  }
`;

// Shader: draw lines by sampling trail texture
const lineVertexShader = `
  uniform sampler2D uTrail;
  uniform float uNumPoints;
  uniform float uTrailHeight;

  attribute float aPointIndex;
  attribute float aSegmentIndex;

  void main() {
    float u = (aPointIndex + 0.5) / uNumPoints;
    float v = (aSegmentIndex + 0.5) / uTrailHeight;
    vec3 pos = texture2D(uTrail, vec2(u, v)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// Every line adds 1, so the buffer ends up holding how many lines cross each pixel
const lineFragmentShader = `
  void main() {
    gl_FragColor = vec4(1.0);
  }
`;

// Average line count inside each dither cell (at most 8×8 samples)
const cellFragmentShader = `
  uniform sampler2D uDensity;
  uniform vec2 uResolution;
  uniform float uCell;
  out vec4 outColor;

  void main() {
    vec2 origin = floor(gl_FragCoord.xy) * uCell;
    float stride = max(1.0, uCell / 8.0);
    float sum = 0.0;
    float count = 0.0;
    for (int y = 0; y < 8; y++) {
      for (int x = 0; x < 8; x++) {
        vec2 offset = (vec2(x, y) + 0.5) * stride;
        if (offset.x > uCell || offset.y > uCell) continue;
        sum += textureLod(uDensity, (origin + offset) / uResolution, 0.0).r;
        count++;
      }
    }
    outColor = vec4(sum / max(count, 1.0));
  }
`;

// Ordered dither. Output is premultiplied and transparent where there is no ink.
const ditherFragmentShader = `
  uniform sampler2D uDensity;
  uniform sampler2D uCells;
  uniform vec2 uResolution;
  uniform float uCell;
  uniform float uPixelRatio;
  uniform float uInk;
  uniform float uTextInk;
  uniform vec4 uTextBox; // center, half size; zero size when there is no text
  uniform vec2 uFade; // from bottom: where the ink is gone, where it is back to full
  uniform vec2 uCursor;
  uniform float uCursorRadius;
  uniform float uCursorAmount;
  uniform vec3 uColors[3];
  uniform bool uDark;
  out vec4 outColor;

  float bayer8(ivec2 p) {
    int v = 0;
    for (int i = 0; i < 3; i++) {
      int x = (p.x >> i) & 1;
      int y = (p.y >> i) & 1;
      v |= ((x ^ y) << (5 - 2 * i)) | (y << (4 - 2 * i));
    }
    return (float(v) + 0.5) / 64.0;
  }

  void main() {
    ivec2 cell = ivec2(floor(gl_FragCoord.xy / uCell));
    vec2 center = (vec2(cell) + 0.5) * uCell;
    float threshold = bayer8(cell);

    // Lines are one device pixel wide, so this keeps the same tone on 1x and 2x screens
    float ink = uInk * uPixelRatio * 0.5;
    if (uTextBox.z > 0.0) {
      vec2 outside = max(abs(center - uTextBox.xy) - uTextBox.zw, 0.0);
      ink *= mix(uTextInk, 1.0, smoothstep(0.0, 130.0 * uPixelRatio, length(outside)));
    }

    float fade = smoothstep(uFade.x, uFade.y, center.y);
    float tone = (1.0 - exp(-texelFetch(uCells, cell, 0).r * 0.6 * ink)) * 3.0 * fade;
    int level = int(floor(tone) + step(threshold, fract(tone)));
    outColor = level <= 0 ? vec4(0.0) : vec4(uColors[min(level, 3) - 1], 1.0);

    // Near the cursor, dissolve the dither back into the clean lines
    if (uCursorRadius > 0.0) {
      float near = 1.0 - smoothstep(0.45, 1.0, length(center - uCursor) / (uCursorRadius * uPixelRatio));
      if (near * uCursorAmount * fade > threshold) {
        float lines = texelFetch(uDensity, ivec2(gl_FragCoord.xy), 0).r;
        float alpha = 1.0 - pow(0.72, lines);
        outColor = uDark
          ? vec4(min(lines * 0.11 * vec3(1.0, 0.45, 0.15), 1.0), 0.0)
          : vec4(uColors[1] * alpha, alpha);
      }
    }
  }
`;

// Hex to raw sRGB components: the dither shader writes straight to the canvas
function hexToVector(hex) {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3((n >> 16) & 255, (n >> 8) & 255, n & 255).divideScalar(255);
}

// Where the bottom fade ends in CSS px, relative to the canvas container
function measureFadeEnd(container) {
  const { top, height } = container.getBoundingClientRect();
  // The text itself slides in, so measure the wrapper around it
  const text = document.getElementById("about me")?.lastElementChild;
  return text ? Math.min(text.getBoundingClientRect().top - top + DITHER_FADE_OVERLAP, height) : height;
}

// Bounds of the headline in CSS px, relative to the canvas container
function measureHeadline(container) {
  const wrapper = document.getElementById("consoleLogOverlayContainer")?.parentElement;
  if (!wrapper) return null;
  const range = document.createRange();
  let box = null;
  wrapper.querySelectorAll("h1").forEach((h1) => {
    range.selectNodeContents(h1);
    const r = range.getBoundingClientRect();
    if (!r.width) return;
    box = box
      ? {
          left: Math.min(box.left, r.left),
          top: Math.min(box.top, r.top),
          right: Math.max(box.right, r.right),
          bottom: Math.max(box.bottom, r.bottom),
        }
      : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
  if (!box) return null;
  const origin = container.getBoundingClientRect();
  return {
    x: (box.left + box.right) / 2 - origin.left,
    y: (box.top + box.bottom) / 2 - origin.top,
    halfWidth: (box.right - box.left) / 2,
    halfHeight: (box.bottom - box.top) / 2,
  };
}

function createInitialPositions(numPoints) {
  const size = numPoints * 4;
  const data = new Float32Array(size);
  const s = 20;
  for (let i = 0; i < numPoints; i++) {
    const r = () => (Math.random() * 2 - 1) * s;
    data[i * 4] = r();
    data[i * 4 + 1] = r();
    data[i * 4 + 2] = r();
    data[i * 4 + 3] = 1;
  }
  return data;
}

function createStateTexture(initialPositions, numPoints) {
  const data = new Float32Array(initialPositions);
  const tex = new THREE.DataTexture(data, numPoints, 1, THREE.RGBAFormat);
  tex.type = THREE.FloatType;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createTrailTexture(initialPositions, numPoints, trailHeight) {
  const size = numPoints * trailHeight * 4;
  const data = new Float32Array(size);
  for (let i = 0; i < numPoints; i++) {
    const x = initialPositions[i * 4];
    const y = initialPositions[i * 4 + 1];
    const z = initialPositions[i * 4 + 2];
    for (let j = 0; j < trailHeight; j++) {
      const idx = (j * numPoints + i) * 4;
      data[idx] = x;
      data[idx + 1] = y;
      data[idx + 2] = z;
      data[idx + 3] = 1;
    }
  }
  const tex = new THREE.DataTexture(data, numPoints, trailHeight, THREE.RGBAFormat);
  tex.type = THREE.FloatType;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export default function LorenzSketch({ onLog }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const containerRef = useRef(null);
  const stateRef = useRef({
    renderer: null,
    camera: null,
    lineScene: null,
    lorenzTargetA: null,
    lorenzTargetB: null,
    trailTargetA: null,
    trailTargetB: null,
    mouseRotation: { x: 0, y: 0 },
    mouseVelocity: { x: 0, y: 0 },
    frameCount: 0,
    animationId: null,
  });

  useEffect(() => {
    if (typeof document === "undefined" || !containerRef.current) return;

    const container = containerRef.current;
    const palette = DITHER_COLORS[isDarkMode ? "dark" : "light"];
    document.documentElement.style.setProperty("--lorenz-log-color", palette[0]);
    stateRef.current.onLog = onLog;
    let renderer;
    try {
      const numPoints = NUM_POINTS;
      const trailHeight = TAIL_SIZE + 1;

      const width = containerRef.current.offsetWidth || window.innerWidth;
      const height = containerRef.current.offsetHeight || window.innerHeight;

      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const aspect = height > 0 ? width / height : 16 / 9;
      const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1000);
      camera.position.z = 70;

      const lineScene = new THREE.Scene();

      // Initialize state and trail from the same positions so early frames don't connect unrelated history
      const initialPositions = createInitialPositions(numPoints);
      const stateTexA = createStateTexture(initialPositions, numPoints);
      const lorenzTargetA = new THREE.WebGLRenderTarget(numPoints, 1, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      });
      const lorenzTargetB = new THREE.WebGLRenderTarget(numPoints, 1, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      });

      const trailTexA = createTrailTexture(initialPositions, numPoints, trailHeight);
      const trailTargetA = new THREE.WebGLRenderTarget(numPoints, trailHeight, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      });
      const trailTargetB = new THREE.WebGLRenderTarget(numPoints, trailHeight, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
      });

    // Orthographic camera for fullscreen quads (simulation passes)
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const copyMaterial = new THREE.ShaderMaterial({
        vertexShader: trailVertexShader,
        fragmentShader: copyFragmentShader,
        uniforms: {
          uSource: { value: null },
          uSize: { value: new THREE.Vector2(1, 1) },
        },
      });
      const copyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copyMaterial);
      copyQuad.frustumCulled = false;
      const copyScene = new THREE.Scene();
      copyScene.add(copyQuad);

      // Seed the ping-pong render targets from the initial textures so all reads
      // come from the same texture type/path from the first visible frame on.
      copyMaterial.uniforms.uSource.value = stateTexA;
      copyMaterial.uniforms.uSize.value.set(numPoints, 1);
      renderer.setRenderTarget(lorenzTargetA);
      renderer.render(copyScene, orthoCamera);

      copyMaterial.uniforms.uSource.value = trailTexA;
      copyMaterial.uniforms.uSize.value.set(numPoints, trailHeight);
      renderer.setRenderTarget(trailTargetA);
      renderer.render(copyScene, orthoCamera);
      renderer.setRenderTarget(null);

    // Lorenz step quad (covers numPoints×1)
    const lorenzMaterial = new THREE.ShaderMaterial({
      vertexShader: lorenzVertexShader,
      fragmentShader: lorenzFragmentShader,
      uniforms: {
        uState: { value: stateTexA },
        uSigma: { value: SIGMA },
        uRho: { value: RHO },
        uBeta: { value: BETA },
        uDt: { value: STEP_SPEED * CALC_ITERATIONS },
        uSteps: { value: CALC_ITERATIONS },
        uNumPoints: { value: numPoints },
      },
    });
    const lorenzQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      lorenzMaterial
    );
    lorenzQuad.frustumCulled = false;
    const lorenzScene = new THREE.Scene();
    lorenzScene.add(lorenzQuad);

    // Trail update quad (covers numPoints × trailHeight)
    const trailMaterial = new THREE.ShaderMaterial({
      vertexShader: trailVertexShader,
      fragmentShader: trailFragmentShader,
      uniforms: {
        uState: { value: null },
        uTrail: { value: trailTexA },
        uNumPoints: { value: numPoints },
        uTrailHeight: { value: trailHeight },
      },
    });
    const trailQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      trailMaterial
    );
    trailQuad.frustumCulled = false;
    const trailScene = new THREE.Scene();
    trailScene.add(trailQuad);

    const injectMaterial = new THREE.ShaderMaterial({
      vertexShader: injectVertexShader,
      fragmentShader: injectFragmentShader,
      uniforms: {
        uState: { value: null },
        uNumPoints: { value: numPoints },
        uInjectIndex: { value: 0 },
        uInjectPos: { value: new THREE.Vector3(0, 0, 0) },
      },
    });
    const injectQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), injectMaterial);
    injectQuad.frustumCulled = false;
    const injectScene = new THREE.Scene();
    injectScene.add(injectQuad);

    const resetTrailMaterial = new THREE.ShaderMaterial({
      vertexShader: trailVertexShader,
      fragmentShader: resetTrailFragmentShader,
      uniforms: {
        uTrail: { value: trailTexA },
        uNumPoints: { value: numPoints },
        uTrailHeight: { value: trailHeight },
        uInjectIndex: { value: 0 },
        uInjectPos: { value: new THREE.Vector3(0, 0, 0) },
      },
    });
    const resetTrailQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      resetTrailMaterial
    );
    resetTrailQuad.frustumCulled = false;
    const resetTrailScene = new THREE.Scene();
    resetTrailScene.add(resetTrailQuad);

    // One Line (LINE_STRIP) per trail so no segment can ever connect two trails
    const lineMaterial = new THREE.ShaderMaterial({
      vertexShader: lineVertexShader,
      fragmentShader: lineFragmentShader,
      uniforms: {
        uTrail: { value: trailTexA },
        uNumPoints: { value: numPoints },
        uTrailHeight: { value: trailHeight },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    if (lineMaterial.linewidth !== undefined) lineMaterial.linewidth = 1;

    const lineGroup = new THREE.Group();
    const trailLines = [];
    const trailAges = new Uint16Array(numPoints);
    trailAges.fill(1);
    const vertsPerTrail = TAIL_SIZE + 1; // head to tail
    for (let k = 0; k < numPoints; k++) {
      const pointIndices = new Float32Array(vertsPerTrail);
      const segmentIndices = new Float32Array(vertsPerTrail);
      for (let j = 0; j <= TAIL_SIZE; j++) {
        pointIndices[j] = k;
        segmentIndices[j] = TAIL_SIZE - j; // head (TAIL_SIZE) first, then tail (0)
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(vertsPerTrail * 3), 3));
      geom.setAttribute("aPointIndex", new THREE.BufferAttribute(pointIndices, 1));
      geom.setAttribute("aSegmentIndex", new THREE.BufferAttribute(segmentIndices, 1));
      geom.setDrawRange(0, 0);
      const line = new THREE.Line(geom, lineMaterial);
      line.frustumCulled = false;
      lineGroup.add(line);
      trailLines.push(line);
    }
    lineScene.add(lineGroup);

    // Dither passes. Both targets are sized in resizeTargets().
    const densityOptions = {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RedFormat,
      type: THREE.HalfFloatType,
      depthBuffer: false,
    };
    const densityTarget = new THREE.WebGLRenderTarget(1, 1, { ...densityOptions, samples: 4 });
    const cellTarget = new THREE.WebGLRenderTarget(1, 1, densityOptions);
    const passOptions = {
      glslVersion: THREE.GLSL3,
      vertexShader: trailVertexShader,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    };
    const resolution = new THREE.Vector2();
    const cellMaterial = new THREE.ShaderMaterial({
      ...passOptions,
      fragmentShader: cellFragmentShader,
      uniforms: {
        uDensity: { value: densityTarget.texture },
        uResolution: { value: resolution },
        uCell: { value: 1 },
      },
    });
    const ditherMaterial = new THREE.ShaderMaterial({
      ...passOptions,
      fragmentShader: ditherFragmentShader,
      uniforms: {
        uDensity: { value: densityTarget.texture },
        uCells: { value: cellTarget.texture },
        uResolution: { value: resolution },
        uCell: { value: 1 },
        uPixelRatio: { value: 1 },
        uInk: { value: DITHER_INK },
        uTextInk: { value: DITHER_TEXT_INK },
        uTextBox: { value: new THREE.Vector4() },
        uFade: { value: new THREE.Vector2(0, 1) },
        uCursor: { value: new THREE.Vector2(-1e4, -1e4) },
        uCursorRadius: { value: DITHER_CURSOR_EFFECT ? DITHER_CURSOR_RADIUS : 0 },
        uCursorAmount: { value: 0 },
        uColors: { value: palette.map(hexToVector) },
        uDark: { value: isDarkMode },
      },
    });
    const passQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), cellMaterial);
    passQuad.frustumCulled = false;
    const passScene = new THREE.Scene();
    passScene.add(passQuad);

    const resizeTargets = () => {
      renderer.getDrawingBufferSize(resolution);
      const ratio = renderer.getPixelRatio();
      const cell = Math.max(1, Math.round(DITHER_CELL_SIZE * ratio));
      cellMaterial.uniforms.uCell.value = cell;
      ditherMaterial.uniforms.uCell.value = cell;
      ditherMaterial.uniforms.uPixelRatio.value = ratio;
      densityTarget.setSize(resolution.x, resolution.y);
      cellTarget.setSize(Math.ceil(resolution.x / cell), Math.ceil(resolution.y / cell));
    };
    resizeTargets();

    const updateLayout = () => {
      const box = containerRef.current && measureHeadline(containerRef.current);
      const k = renderer.getPixelRatio();
      if (containerRef.current) {
        const end = resolution.y - measureFadeEnd(containerRef.current) * k;
        ditherMaterial.uniforms.uFade.value.set(end, end + Math.max(window.innerHeight * DITHER_FADE_LENGTH * k, 1));
      }
      if (box) {
        ditherMaterial.uniforms.uTextBox.value.set(
          box.x * k,
          resolution.y - box.y * k,
          box.halfWidth * k,
          box.halfHeight * k
        );
      } else {
        ditherMaterial.uniforms.uTextBox.value.set(0, 0, 0, 0);
      }
    };

    // Viewport position of the cursor; null while it is outside the window
    let cursor = null;
    let renderedWidth = width;
    let renderedHeight = height;

    stateRef.current = {
      renderer,
      camera,
      lineScene,
      lorenzTargetA,
      lorenzTargetB,
      trailTargetA,
      trailTargetB,
      lorenzMaterial,
      lorenzScene,
      trailMaterial,
      trailScene,
      resetTrailMaterial,
      resetTrailScene,
      injectMaterial,
      injectScene,
      lineGroup,
      lineMaterial,
      orthoCamera,
      numPoints,
      trailHeight,
      mouseRotation: { x: 0, y: 0 },
      mouseVelocity: { x: 0, y: 0 },
      mouseDeltaX: 0,
      mouseDeltaY: 0,
      frameCount: 0,
      animationId: null,
      lastMouseActivity: 0,
      onLog,
    };

    onLog?.(
      `Initial parameters numPoints = ${numPoints}, tailSize = ${TAIL_SIZE}, σ = ${SIGMA}, ρ = ${RHO}, β = ${BETA.toFixed(3)}`,
      "INIT"
    );

    let stateRead = lorenzTargetA.texture;
    let stateWrite = lorenzTargetB;
    let trailRead = trailTargetA.texture;
    let trailWrite = trailTargetB;

    const onResize = () => {
      const s = stateRef.current;
      if (!s.renderer) return;
      const w = containerRef.current?.offsetWidth || window.innerWidth;
      const h = containerRef.current?.offsetHeight || window.innerHeight;
      s.renderer.setSize(w, h);
      resizeTargets();
      updateLayout();
      s.camera.aspect = w / h;
      s.camera.updateProjectionMatrix();
      s.onLog?.(`Canvas resized to ${w}x${h}px, aspect ratio = ${(w / h).toFixed(3)}`, "CANVAS");
    };

    const onMouseMove = (e) => {
      const s = stateRef.current;
      if (!s) return;
      cursor = { x: e.clientX, y: e.clientY };
      const deltaX = e.movementX || 0;
      const deltaY = e.movementY || 0;
      const magnitude = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      // Accumulate deltas; applied once per frame in animate() to match P5 (one update per frame)
      s.mouseDeltaX += deltaX;
      s.mouseDeltaY += deltaY;
      if (magnitude > 0.5 && s.frameCount - s.lastMouseActivity > 30) {
        const rotMag = Math.sqrt(s.mouseRotation.x ** 2 + s.mouseRotation.y ** 2);
        s.onLog?.(`Cursor Δ=${magnitude.toFixed(1)}px, camera rotation=${rotMag.toFixed(3)}`, "MOUSE");
        s.lastMouseActivity = s.frameCount;
      }
    };

    const onMouseLeave = () => {
      cursor = null;
    };

    function animate() {
      const s = stateRef.current;
      if (!s.renderer || !s.lineScene) return;
      try {
        s.frameCount++;
        const time = s.frameCount * 0.001;

        for (let step = 0; step < CALC_ITERATIONS; step++) {
          s.lorenzMaterial.uniforms.uState.value = stateRead;
          s.renderer.setRenderTarget(stateWrite);
          s.renderer.render(s.lorenzScene, s.orthoCamera);
          stateRead = stateWrite.texture;
          stateWrite = stateWrite === s.lorenzTargetA ? s.lorenzTargetB : s.lorenzTargetA;
        }

        // Replace one point with random position periodically (like original)
        if (s.frameCount >= INJECT_START_FRAME && s.frameCount % INJECT_INTERVAL === 0) {
          const injectIndex = Math.floor(s.frameCount / INJECT_INTERVAL) % s.numPoints;
          const r = () => (Math.random() * 2 - 1) * 100;
          const injectPos = new THREE.Vector3(r(), r(), r());
          s.onLog?.(
            `Replacing oldest point with new one at (${injectPos.x.toFixed(2)}, ${injectPos.y.toFixed(2)}, ${injectPos.z.toFixed(2)})`,
            "POINTS"
          );
          s.injectMaterial.uniforms.uState.value = stateRead;
          s.injectMaterial.uniforms.uInjectIndex.value = injectIndex;
          s.injectMaterial.uniforms.uInjectPos.value.copy(injectPos);
          s.renderer.setRenderTarget(stateWrite);
          s.renderer.render(s.injectScene, s.orthoCamera);
          stateRead = stateWrite.texture;
          stateWrite = stateWrite === s.lorenzTargetA ? s.lorenzTargetB : s.lorenzTargetA;

          // Match the original P5 behavior: when a point is replaced,
          // its entire trail history is reset to the new position.
          s.resetTrailMaterial.uniforms.uTrail.value = trailRead;
          s.resetTrailMaterial.uniforms.uInjectIndex.value = injectIndex;
          s.resetTrailMaterial.uniforms.uInjectPos.value.copy(injectPos);
          s.renderer.setRenderTarget(trailWrite);
          s.renderer.render(s.resetTrailScene, s.orthoCamera);
          trailRead = trailWrite.texture;
          trailWrite = trailWrite === s.trailTargetA ? s.trailTargetB : s.trailTargetA;
          trailAges[injectIndex] = 1;
          trailLines[injectIndex].geometry.setDrawRange(0, 0);
        }

        // Trail update (state -> trail)
        s.trailMaterial.uniforms.uState.value = stateRead;
        s.trailMaterial.uniforms.uTrail.value = trailRead;
        s.renderer.setRenderTarget(trailWrite);
        s.renderer.render(s.trailScene, s.orthoCamera);
        trailRead = trailWrite.texture;
        trailWrite = trailWrite === s.trailTargetA ? s.trailTargetB : s.trailTargetA;

        // Match original P5 behavior: trails grow one vertex at a time until they reach full length.
        for (let i = 0; i < s.numPoints; i++) {
          trailAges[i] = Math.min(trailAges[i] + 1, s.trailHeight);
          trailLines[i].geometry.setDrawRange(
            0,
            trailAges[i] >= 2 ? trailAges[i] : 0
          );
        }

        // Apply accumulated mouse deltas once per frame (like P5 draw()) to avoid drift
        const mouseScale = 0.02 / 1000;
        s.mouseRotation.x += s.mouseDeltaX * mouseScale; // horizontal -> orbit (lineGroup.rotation.y)
        s.mouseRotation.y += s.mouseDeltaY * mouseScale;  // vertical -> tilt (lineGroup.rotation.x)
        s.mouseDeltaX = 0;
        s.mouseDeltaY = 0;
        // Gentle decay so view returns toward auto-orbit when mouse stops
        s.mouseRotation.x *= 0.998;
        s.mouseRotation.y *= 0.998;

        // Main view: rotate and draw lines
        s.lineMaterial.uniforms.uTrail.value = trailRead;
        s.lineGroup.rotation.order = "YXZ";
        const t = time * ROTATION_SPEED;
        s.lineGroup.rotation.y = t / 2 - Math.PI / 10;
        s.lineGroup.rotation.x = t;
        s.lineGroup.rotation.x -= s.mouseRotation.y;
        s.lineGroup.rotation.y -= s.mouseRotation.x;
        s.lineGroup.position.set(10, 0, -20);

        const w = containerRef.current?.offsetWidth || window.innerWidth;
        const h = containerRef.current?.offsetHeight || window.innerHeight;
        if (w > 0 && h > 0 && (renderedWidth !== w || renderedHeight !== h)) {
          renderedWidth = w;
          renderedHeight = h;
          s.renderer.setSize(w, h);
          resizeTargets();
          updateLayout();
          s.camera.aspect = w / h;
          s.camera.updateProjectionMatrix();
        }
        // The headline animates in and its font loads late, so keep its bounds fresh
        if (s.frameCount % 30 === 1) updateLayout();

        const { uCursor, uCursorAmount } = ditherMaterial.uniforms;
        if (cursor && DITHER_CURSOR_EFFECT) {
          const rect = s.renderer.domElement.getBoundingClientRect();
          const ratio = s.renderer.getPixelRatio();
          const x = (cursor.x - rect.left) * ratio;
          const y = resolution.y - (cursor.y - rect.top) * ratio;
          if (uCursorAmount.value < 0.01) uCursor.value.set(x, y);
          uCursor.value.x += (x - uCursor.value.x) * 0.15;
          uCursor.value.y += (y - uCursor.value.y) * 0.15;
        }
        uCursorAmount.value += ((cursor ? 1 : 0) - uCursorAmount.value) * 0.08;

        // First load: fade the ink in, and thin it behind the headline only as the headline arrives
        ditherMaterial.uniforms.uInk.value = DITHER_INK * attractorInk();
        ditherMaterial.uniforms.uTextInk.value = 1 + (DITHER_TEXT_INK - 1) * headlineProgress();

        s.renderer.setClearColor(0x000000, 0);
        s.renderer.setRenderTarget(densityTarget);
        s.renderer.clear();
        s.renderer.render(s.lineScene, s.camera);

        passQuad.material = cellMaterial;
        s.renderer.setRenderTarget(cellTarget);
        s.renderer.render(passScene, s.orthoCamera);

        passQuad.material = ditherMaterial;
        s.renderer.setRenderTarget(null);
        s.renderer.render(passScene, s.orthoCamera);
      } catch (err) {
        console.error("LorenzSketch animate error:", err);
        return;
      }
      s.animationId = requestAnimationFrame(animate);
    }

    animate();
    startEntrance();

    const resizeTimeout = setTimeout(onResize, 0);
    window.addEventListener("resize", onResize);
    // Listen on window so we get mouse events even though the Lorenz container is at z-index -1 (behind content)
    window.addEventListener("mousemove", onMouseMove);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      if (stateRef.current.animationId != null) {
        cancelAnimationFrame(stateRef.current.animationId);
      }
      stateRef.current.renderer?.dispose();
      stateRef.current.lorenzTargetA?.dispose();
      stateRef.current.lorenzTargetB?.dispose();
      stateRef.current.trailTargetA?.dispose();
      stateRef.current.trailTargetB?.dispose();
      if (stateRef.current.lineGroup) {
        stateRef.current.lineGroup.children.forEach((child) => child.geometry?.dispose());
      }
      stateRef.current.lineMaterial?.dispose();
      stateRef.current.lorenzMaterial?.dispose();
      stateRef.current.trailMaterial?.dispose();
      stateRef.current.resetTrailMaterial?.dispose();
      stateRef.current.injectMaterial?.dispose();
      densityTarget.dispose();
      cellTarget.dispose();
      cellMaterial.dispose();
      ditherMaterial.dispose();
      passQuad.geometry.dispose();
      copyMaterial.dispose();
      copyQuad.geometry.dispose();
      if (container?.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    } catch (err) {
      console.error("LorenzSketch setup error:", err);
      return () => {};
    }
  }, [isDarkMode, onLog]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    setIsDarkMode(document.body.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.body.classList.contains("dark"));
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      id="lorenz-container"
      ref={containerRef}
    />
  );
}
