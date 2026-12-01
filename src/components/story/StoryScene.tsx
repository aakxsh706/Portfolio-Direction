"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { gsap } from "@/lib/motion";
import { STORY } from "@/lib/content";
import { sound } from "@/lib/sound";
import { createScreen, SCREEN_H, SCREEN_W } from "./screen";
import { createSlides } from "./slides";
import { createDigitalWorld } from "./digitalWorld";

export type StoryControls = { connect: () => void; skip: () => void };

type Props = {
  /** 0 → 1 across the whole story section */
  progress: React.RefObject<number>;
  /** start already booted (reduced motion, or the visitor came back mid-page) */
  startReady: boolean;
  controlsRef: React.RefObject<StoryControls | null>;
  onConnected: () => void;
  onBooted: () => void;
  onFail: () => void;
};

/** story beats, as fractions of the section's scroll */
export const BEATS = {
  slideSwap: 0.064,
  powerOff: 0.154,
  swap: 0.176,
  settle: 0.2,
  pushFrom: 0.225,
  diveFrom: 0.285,
  enter: 0.345,
  /** after the desktop: the flight through the digital world */
  worldFrom: 0.48,
  worldTo: 0.9,
};

const LIFT = 1.15;
/** the old CRT's glass, and the modern monitor's panel */
const CRT = { w: 3.5, h: 2.66, y: 2.32 + LIFT, z: 1.81 };
const LCD = { w: 5.16, h: 2.96, y: 3.4, z: 1.08 };

const CLOSE = new THREE.Vector3(0, CRT.y + 0.06, 9.6);
const WIDE = new THREE.Vector3(0.3, 4.7, 17.5);
const WIDE_LOOK = new THREE.Vector3(0, 2.9, 0.5);
const NIGHT = new THREE.Vector3(-0.2, 4.3, 16);
const NIGHT_LOOK = new THREE.Vector3(0, 3.0, 0.8);
const LCD_PUSH = new THREE.Vector3(0, LCD.y, 8.2);
const LCD_FILL = new THREE.Vector3(0, LCD.y, LCD.z + 2.3);

const ease = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/** same barrel curve as the CRT shader, so pointer hits land where the pixels appear */
const barrel = (u: number, v: number) => {
  const cx = u - 0.5;
  const cy = v - 0.5;
  const k = 1 + 0.14 * (cx * cx + cy * cy);
  return [0.5 + cx * k, 0.5 + cy * k];
};

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const VERT_FULL = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const CRT_FRAG = /* glsl */ `
  uniform sampler2D uUi;
  uniform sampler2D uSlide;
  uniform float uSlideMix;
  uniform float uTime;
  uniform float uPower;
  uniform float uCollapse;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    vec2 uv = 0.5 + c * (1.0 + 0.14 * dot(c, c));
    // switching off: the picture squeezes to a bright line, then to a dot
    float squeeze = max(0.001, 1.0 - uCollapse * 0.985);
    float pinch = max(0.001, 1.0 - max(0.0, uCollapse - 0.75) * 3.9);
    uv = vec2(0.5 + (uv.x - 0.5) / pinch, 0.5 + (uv.y - 0.5) / squeeze);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      #include <colorspace_fragment>
      return;
    }
    vec3 col = mix(texture2D(uUi, uv).rgb, texture2D(uSlide, uv).rgb, uSlideMix);
    col *= 0.86 + 0.14 * sin(uv.y * 240.0 * 3.14159);
    col *= mix(0.5, 1.0, smoothstep(0.78, 0.2, length(c)));
    col *= 0.985 + 0.015 * sin(uTime * 55.0);
    col = col * uPower + vec3(0.9, 0.95, 1.0) * uCollapse * uCollapse * 1.5;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

/** flowing blue ribbons, the modern desktop's wallpaper (also drawn full-screen) */
const WALL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform float uBar;
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float t = uTime * 0.12;
    vec2 q = p * 2.2;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      q += 0.32 * vec2(sin(q.y * 1.7 + t * 1.3 + fi * 1.1), cos(q.x * 1.9 - t + fi * 0.7));
    }
    float bands = 0.5 + 0.5 * sin(q.x * 3.0 + q.y * 2.0);
    float bloom = smoothstep(1.15, 0.05, length(p - vec2(0.18, -0.06)));
    vec3 col = mix(vec3(0.006, 0.01, 0.04), vec3(0.04, 0.14, 0.9), bands * bloom);
    col += vec3(0.3, 0.5, 1.0) * pow(bands, 10.0) * bloom * 0.8;
    if (uBar > 0.5 && vUv.y < 0.075) {
      col = mix(col, vec3(0.015, 0.02, 0.05), 0.85);
      for (int i = 0; i < 4; i++) {
        vec2 d = abs(vUv - vec2(0.45 + float(i) * 0.034, 0.037));
        if (d.x < 0.009 && d.y < 0.016) col = vec3(0.75, 0.8, 0.95);
      }
      if (abs(vUv.x - 0.93) < 0.03 && abs(vUv.y - 0.037) < 0.008) col = vec3(0.6, 0.65, 0.8);
    }
    gl_FragColor = vec4(col * uPower, 1.0);
    #include <colorspace_fragment>
  }
`;

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function haloTexture() {
  return canvasTexture(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
}

/** pegboard: pale board with a grid of holes, tinted by the wall material */
function pegboardTexture() {
  const t = canvasTexture(256, 256, (g) => {
    g.fillStyle = "#d9cbb8";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(0,0,0,0.04)";
    for (let i = 0; i < 400; i++) g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    g.fillStyle = "#3a2a1e";
    for (let y = 16; y < 256; y += 32) for (let x = 16; x < 256; x += 32) {
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 7);
  return t;
}

function posterSun() {
  return canvasTexture(256, 360, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, "#2a1c4a");
    sky.addColorStop(1, "#b14a5a");
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 360);
    g.fillStyle = "#f2c14e";
    g.beginPath();
    g.arc(128, 190, 70, Math.PI, 0);
    g.fill();
    g.fillStyle = "#1c1430";
    for (let i = 0; i < 6; i++) g.fillRect(0, 196 + i * 12, 256, 4 + i);
    g.fillRect(0, 260, 256, 100);
    g.fillStyle = "#f3ead8";
    g.font = "bold 34px Impact, sans-serif";
    g.textAlign = "center";
    g.fillText("LATE", 128, 60);
    g.fillText("NIGHTS", 128, 98);
  });
}

function posterRobot() {
  return canvasTexture(256, 340, (g) => {
    g.fillStyle = "#e8c66a";
    g.fillRect(0, 0, 256, 340);
    g.fillStyle = "#2a2018";
    g.fillRect(68, 90, 120, 104);
    g.fillRect(120, 60, 16, 30);
    g.fillRect(112, 48, 32, 16);
    g.fillStyle = "#e8c66a";
    g.fillRect(90, 118, 22, 22);
    g.fillRect(144, 118, 22, 22);
    g.fillRect(98, 162, 60, 10);
    g.fillStyle = "#2a2018";
    g.font = "bold 30px Impact, sans-serif";
    g.textAlign = "center";
    g.fillText("HELLO, WORLD", 128, 250);
    g.font = "16px Georgia, serif";
    g.fillText("make it, then make it better", 128, 284);
  });
}

function calendarTexture() {
  return canvasTexture(200, 240, (g) => {
    g.fillStyle = "#efe6d6";
    g.fillRect(0, 0, 200, 240);
    g.fillStyle = "#8a3b2b";
    g.fillRect(0, 0, 200, 46);
    g.fillStyle = "#efe6d6";
    g.font = "bold 24px Georgia, serif";
    g.textAlign = "center";
    g.fillText("OCTOBER", 100, 32);
    g.fillStyle = "#4a3a2a";
    g.font = "15px Georgia, serif";
    for (let d = 0; d < 31; d++) g.fillText(String(d + 1), 24 + (d % 7) * 26, 80 + Math.floor(d / 7) * 34);
    g.strokeStyle = "#c0392b";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(24 + 5 * 26, 75 + 3 * 34, 13, 0, Math.PI * 2);
    g.stroke();
  });
}

function clockTexture() {
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = "#efe6d6";
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#3a2a1e";
    g.lineWidth = 10;
    g.stroke();
    g.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
      g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
      g.stroke();
    }
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + 52, 128 - 30);
    g.moveTo(128, 128);
    g.lineTo(128 - 10, 128 - 80);
    g.stroke();
  });
}

function noteTexture() {
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = "#e8c66a";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(0,0,0,0.06)";
    g.fillRect(0, 0, 256, 34);
    g.fillStyle = "#3a2a14";
    g.font = "italic 600 40px Georgia, serif";
    g.fillText("TODO:", 26, 100);
    g.font = "italic 34px Georgia, serif";
    g.fillText("make something", 26, 160);
    g.fillText("ship it", 26, 212);
  });
}

export default function StoryScene({ progress, startReady, controlsRef, onConnected, onBooted, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    } catch {
      onFail();
      return;
    }
    // rendered a little under native resolution and scaled up crisply: the soft pixel look of the film
    let pixelRatio = Math.min(window.devicePixelRatio, 2) * (desktop ? 0.62 : 0.55);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = desktop;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    // nothing that casts a shadow moves (only the camera does), so the shadow map is drawn once
    // and again only when the desk changes era, instead of on every frame
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "block h-full w-full touch-none [image-rendering:pixelated]";
    el.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const keep = <T extends THREE.BufferGeometry | THREE.Material>(x: T) => {
      if (x instanceof THREE.Material) materials.push(x);
      else geometries.push(x);
      return x;
    };
    const box = (w: number, h: number, d: number, r = 0) => keep(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d));
    const std = (color: string, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
      keep(new THREE.MeshStandardMaterial({ color, roughness, ...extra }));
    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, shadow = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = shadow;
      parent.add(m);
      return m;
    };

    // ------------------------------------------------------------ the room
    const room = new THREE.Scene();
    const warmBg = new THREE.Color("#140c07");
    const coolBg = new THREE.Color("#04060d");
    room.background = warmBg.clone();
    room.fog = new THREE.Fog(warmBg.clone(), 12, 30);
    const camera = new THREE.PerspectiveCamera(33, 1, 0.05, 80);

    const plastic = std("#cfc6b3", 0.55);
    const wood = std("#5c3a22", 0.62);
    const dark = std("#0d0b09", 0.6);
    const wallMat = std("#8a5a3a", 0.95, { map: pegboardTexture() });
    const warmWall = new THREE.Color("#8a5a3a");
    const coolWall = new THREE.Color("#1a2236");

    const desk = add(room, box(18, 0.3, 8), wood, 0, -0.15, 1.2);
    desk.castShadow = false;
    const wall = add(room, keep(new THREE.PlaneGeometry(40, 20)), wallMat, 0, 7, -3.2);
    wall.castShadow = false;

    // wall: shelf of books, posters, calendar, clock, polaroids
    add(room, box(3.8, 0.12, 0.9), wood, -5.4, 5.6, -2.7);
    const bookColors = ["#6b4a33", "#3d4a5c", "#7a6a4f", "#4f3a2a", "#8a7058", "#5a3424", "#45524a", "#7a5a3c", "#33302c"];
    let bx = -7.1;
    bookColors.forEach((c, i) => {
      const w = 0.18 + ((i * 37) % 13) / 100;
      const h = 0.8 + ((i * 53) % 40) / 100;
      const book = add(room, box(w, h, 0.62), std(c, 0.8), bx + w / 2, 5.66 + h / 2, -2.7);
      if (i === 6) book.rotation.z = 0.28;
      bx += w + 0.03;
    });
    const flat = (tex: THREE.Texture, w: number, h: number, x: number, y: number, rz = 0) => {
      const m = add(room, keep(new THREE.PlaneGeometry(w, h)), std("#ffffff", 0.9, { map: tex }), x, y, -3.17, false);
      m.rotation.z = rz;
      return m;
    };
    flat(posterSun(), 1.9, 2.67, 5.4, 5.6, -0.02);
    flat(posterRobot(), 1.5, 2.0, 3.4, 3.9, 0.03);
    flat(calendarTexture(), 1.3, 1.56, -7.8, 3.6, 0.02);
    flat(clockTexture(), 1.3, 1.3, -3.0, 7.0);
    [
      [7.2, 3.5, 0.12],
      [7.9, 4.3, -0.1],
    ].forEach(([x, y, r]) => {
      const pol = flat(canvasTexture(64, 76, (g) => {
        g.fillStyle = "#f2ede4";
        g.fillRect(0, 0, 64, 76);
        g.fillStyle = r > 0 ? "#3d6aa8" : "#c7853a";
        g.fillRect(6, 6, 52, 50);
      }), 0.7, 0.84, x, y, r);
      pol.position.z = -3.15;
    });

    // ------------------------------------------------- the retro set (era 0)
    const retro = new THREE.Group();
    room.add(retro);
    add(retro, box(4.7, 3.9, 1.2, 0.22), plastic, 0, 2.16 + LIFT, 1.2);
    add(retro, box(3.9, 3.3, 2.6, 0.45), plastic, 0, 2.1 + LIFT, -0.5);
    add(retro, box(2.6, 0.36, 2.4, 0.12), plastic, 0, 0.18 + LIFT, 0.6);
    add(retro, keep(new THREE.PlaneGeometry(CRT.w + 0.24, CRT.h + 0.24)), dark, 0, CRT.y, CRT.z - 0.008, false);
    const powerMat = keep(new THREE.MeshBasicMaterial({ color: "#3a2a1a" }));
    add(retro, box(0.14, 0.06, 0.02), powerMat, 1.85, 0.62 + LIFT, 1.81, false);
    for (let i = 0; i < 6; i++) add(retro, box(0.42, 0.035, 0.02), dark, -1.6 + (i % 3) * 0.5, 0.56 + LIFT + Math.floor(i / 3) * 0.1, 1.81, false);
    const note = add(retro, keep(new THREE.PlaneGeometry(0.85, 0.85)), std("#ffffff", 0.9, { map: noteTexture() }), 1.95, 3.72 + LIFT, 1.83, false);
    note.rotation.z = -0.14;
    add(retro, box(5.6, LIFT, 3.8, 0.12), plastic, 0, LIFT / 2, 0.9);
    [-1.2, 0.6].forEach((x) => add(retro, box(1.3, 0.09, 0.02), dark, x, 0.72, 2.81, false));
    const caseLedMat = keep(new THREE.MeshBasicMaterial({ color: "#3a2a1a" }));
    add(retro, box(0.1, 0.1, 0.02), caseLedMat, 2.15, 0.42, 2.81, false);
    add(retro, box(0.34, 0.34, 0.08, 0.03), std("#bdb4a1", 0.5), 2.15, 0.78, 2.8);
    add(retro, box(4.4, 0.22, 1.5, 0.08), plastic, 0, 0.11, 4.1);
    const keys = new THREE.InstancedMesh(box(0.22, 0.09, 0.22, 0.03), std("#ddd5c4", 0.5), 60);
    const m4 = new THREE.Matrix4();
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 15; k++) {
        m4.makeTranslation(-1.96 + k * 0.28, 0.26, 3.68 + r * 0.28);
        keys.setMatrixAt(r * 15 + k, m4);
      }
    keys.castShadow = true;
    retro.add(keys);
    add(retro, box(0.46, 0.18, 0.72, 0.08), plastic, 3.3, 0.09, 4.2);
    // the left speaker belongs to the retro era; the modern tower takes its place
    const speakerMat = std("#c2b8a3", 0.6);
    const coneMat = std("#2a2420", 0.8);
    const speaker = (parent: THREE.Object3D, x: number) => {
      add(parent, box(1.4, 2.0, 1.4, 0.08), speakerMat, x, 1.0, 1.5);
      [
        [0.75, 0.44],
        [1.55, 0.17],
      ].forEach(([y, r]) => {
        const cone = add(parent, keep(new THREE.CylinderGeometry(r, r, 0.06, 32)), coneMat, x, y, 2.21, false);
        cone.rotation.x = Math.PI / 2;
      });
    };
    speaker(retro, -4.5);
    speaker(room, 4.5);

    // the CRT glass: pixel UI, story slides, and the switch-off collapse
    const cssVar = (n: string, f: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || f;
    const screen = createScreen(cssVar("--font-vt", "monospace"));
    const slides = createSlides(STORY.screen, cssVar("--font-anton", "Impact"), cssVar("--font-inter", "sans-serif"));
    const crtGeo = keep(new THREE.PlaneGeometry(CRT.w, CRT.h, 24, 18));
    const cp = crtGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const nx = cp.getX(i) / (CRT.w / 2);
      const ny = cp.getY(i) / (CRT.h / 2);
      cp.setZ(i, 0.07 * (1 - (nx * nx + ny * ny) / 2));
    }
    const crtMat = keep(
      new THREE.ShaderMaterial({
        uniforms: {
          uUi: { value: screen.texture },
          uSlide: { value: slides.texture },
          uSlideMix: { value: 0 },
          uTime: { value: 0 },
          uPower: { value: 1 },
          uCollapse: { value: 0 },
        },
        vertexShader: VERT,
        fragmentShader: CRT_FRAG,
      }),
    );
    const crtMesh = add(retro, crtGeo, crtMat, 0, CRT.y, CRT.z, false);

    // ------------------------------------------------ the modern set (era 1)
    const modern = new THREE.Group();
    modern.visible = false;
    room.add(modern);
    const black = std("#101218", 0.35, { metalness: 0.4 });
    add(modern, box(LCD.w + 0.24, LCD.h + 0.24, 0.12, 0.04), black, 0, LCD.y, LCD.z - 0.08);
    add(modern, keep(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 16)), black, 0, LCD.y - 2.0, LCD.z - 0.3);
    add(modern, box(1.6, 0.06, 1.1, 0.03), black, 0, 0.03, LCD.z - 0.1);
    const wallUniforms = (aspect: number, bar: number) => ({ uTime: { value: 0 }, uAspect: { value: aspect }, uBar: { value: bar }, uPower: { value: 1 } });
    const lcdMat = keep(new THREE.ShaderMaterial({ uniforms: wallUniforms(LCD.w / LCD.h, 1), vertexShader: VERT, fragmentShader: WALL_FRAG }));
    add(modern, keep(new THREE.PlaneGeometry(LCD.w, LCD.h)), lcdMat, 0, LCD.y, LCD.z, false);
    add(modern, box(1.15, 2.7, 2.6, 0.05), black, -4.4, 1.35, 1.2);
    const rgb = keep(new THREE.MeshBasicMaterial({ color: "#4c7dff" }));
    add(modern, box(0.04, 2.3, 0.04), rgb, -3.81, 1.35, 2.5, false);
    add(modern, box(4.6, 0.08, 1.3, 0.03), std("#1c1f26", 0.5), 0, 0.04, 4.0);
    add(modern, box(0.4, 0.12, 0.66, 0.06), std("#1c1f26", 0.4), 3.2, 0.06, 4.1);

    // full-screen wallpaper for the moment the camera passes into the monitor
    const fullMat = keep(new THREE.ShaderMaterial({ uniforms: wallUniforms(1, 0), vertexShader: VERT_FULL, fragmentShader: WALL_FRAG, depthTest: false }));
    const fullScene = new THREE.Scene();
    fullScene.add(new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), fullMat));
    const fullCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // the digital world behind the desktop
    const world = createDigitalWorld({ desktop });

    // --------------------------------------------- shared props on the desk
    const pencilCup = add(room, keep(new THREE.CylinderGeometry(0.3, 0.28, 0.7, 24)), std("#6b4a33", 0.7), -3.4, 0.35, 3.7);
    void pencilCup;
    for (let i = 0; i < 4; i++) {
      const pencil = add(room, keep(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6)), std(["#d9a441", "#3d4a5c", "#8a3b2b", "#d9a441"][i]), -3.4 + (i - 1.5) * 0.08, 0.95, 3.7 + (i % 2) * 0.06);
      pencil.rotation.z = (i - 1.5) * 0.12;
    }
    const cupMat = std("#2e4a6e", 0.35);
    add(room, keep(new THREE.CylinderGeometry(0.33, 0.3, 0.72, 32)), cupMat, 5.9, 0.36, 3.4);
    add(room, keep(new THREE.TorusGeometry(0.17, 0.05, 12, 24)), cupMat, 6.26, 0.38, 3.4);
    add(room, keep(new THREE.CylinderGeometry(0.55, 0.42, 1.0, 24)), std("#8a5636", 0.85), 6.9, 0.5, 1.3);
    const leafMat = std("#36432a", 0.8, { flatShading: true });
    const leafGeo = keep(new THREE.IcosahedronGeometry(0.5, 0));
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const leaf = add(room, leafGeo, leafMat, 6.9 + Math.cos(a) * 0.5, 1.4 + (i / 11) * 1.8, 1.3 + Math.sin(a) * 0.5);
      leaf.scale.set(1, 0.32, 0.55);
      leaf.rotation.set(Math.sin(i) * 0.9, a, Math.cos(i) * 0.6);
    }

    // the desk lamp
    const metal = std("#2a2622", 0.4, { metalness: 0.6 });
    const lampBase = new THREE.Vector3(-6.6, 0, 0.9);
    const elbow = lampBase.clone().add(new THREE.Vector3(0.6, 2.6, 0));
    const head = lampBase.clone().add(new THREE.Vector3(1.9, 3.3, 0.2));
    const segment = (from: THREE.Vector3, to: THREE.Vector3) => {
      const arm = add(room, keep(new THREE.CylinderGeometry(0.05, 0.05, from.distanceTo(to), 12)), metal, 0, 0, 0);
      arm.position.copy(from).add(to).multiplyScalar(0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    };
    add(room, keep(new THREE.CylinderGeometry(0.6, 0.7, 0.14, 32)), metal, lampBase.x, 0.07, lampBase.z);
    segment(lampBase.clone().setY(0.14), elbow);
    segment(elbow, head);
    add(room, keep(new THREE.SphereGeometry(0.1, 16, 12)), metal, elbow.x, elbow.y, elbow.z);
    const aim = new THREE.Vector3(-1.4, 0.4, 2.6).sub(head).normalize();
    const shade = add(room, keep(new THREE.CylinderGeometry(0.2, 0.72, 0.95, 32, 1, true)), std("#9a938a", 0.4, { metalness: 0.35, side: THREE.DoubleSide, emissive: new THREE.Color("#3a2414") }), 0, 0, 0);
    shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim);
    shade.position.copy(head).addScaledVector(aim, 0.35);
    const bulbPos = head.clone().addScaledVector(aim, 0.62);
    const bulb = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: haloTexture(), color: "#ffd9a8", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    bulb.position.copy(bulbPos);
    bulb.scale.set(2.2, 2.2, 1);
    room.add(bulb);
    const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: haloTexture(), color: "#ff9a50", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45 })));
    glow.position.set(-3.2, 0.3, 2.6);
    glow.scale.set(6, 4, 1);
    room.add(glow);

    // ------------------------------------------------------------- lights
    const lampLight = new THREE.SpotLight("#ffb06a", 260, 22, 0.75, 0.75, 1.5);
    lampLight.position.copy(bulbPos);
    lampLight.target.position.set(-0.4, 1.4, 2.4);
    lampLight.castShadow = desktop;
    lampLight.shadow.mapSize.set(1024, 1024);
    lampLight.shadow.bias = -0.0006;
    room.add(lampLight, lampLight.target);
    const deskFill = new THREE.PointLight("#ff9050", 30, 9, 1.6);
    deskFill.position.set(-4, 0.8, 3.2);
    room.add(deskFill);
    const wallWash = new THREE.SpotLight("#c87a45", 140, 28, 0.95, 1, 1.5);
    wallWash.position.set(4, 7, 9);
    wallWash.target.position.set(-1, 4, -3);
    room.add(wallWash, wallWash.target);
    const screenLight = new THREE.PointLight("#9cc0ff", 0, 12, 1.6);
    screenLight.position.set(0, CRT.y, 3.4);
    room.add(screenLight);
    const hemi = new THREE.HemisphereLight("#ffd7a8", "#1a0f08", 0.6);
    room.add(hemi);
    const rim = new THREE.DirectionalLight("#ff9a52", 0.9);
    rim.position.set(6, 6, -2);
    room.add(rim);
    // the look of each era, blended by the swap
    const ERA = {
      lamp: [260, 30],
      fill: [30, 0],
      wash: [140, 80],
      screen: [2.6, 24],
      hemi: [0.6, 0.75],
      rim: [0.9, 0.15],
      glow: [0.45, 0.04],
    } as const;
    const warmWash = new THREE.Color("#c87a45");
    const coolWash = new THREE.Color("#3b4f8a");
    const warmHemi = new THREE.Color("#ffd7a8");
    const coolHemi = new THREE.Color("#6f86c8");

    // dust in the lamp light; by night it drifts down like snow through the monitor glow
    const dustCount = desktop ? 320 : 140;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = -8 + Math.random() * 16;
      dustPos[i * 3 + 1] = Math.random() * 8.5;
      dustPos[i * 3 + 2] = -2 + Math.random() * 8;
    }
    const dustGeo = keep(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = keep(new THREE.PointsMaterial({ color: "#ffd2a0", size: 0.03, transparent: true, opacity: 0.5, depthWrite: false }));
    const dust = new THREE.Points(dustGeo, dustMat);
    room.add(dust);
    const warmDust = new THREE.Color("#ffd2a0");
    const coolDust = new THREE.Color("#dfe8ff");

    // ---------------------------------------------- post: depth of field
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio);
    composer.addPass(new RenderPass(room, camera));
    const bokeh = new BokehPass(room, camera, { focus: 10, aperture: desktop ? 0.0012 : 0.0006, maxblur: 0.008 });
    composer.addPass(bokeh);
    composer.addPass(new OutputPass());
    const bokehUniforms = bokeh.uniforms as unknown as Record<string, { value: number }>;

    // ------------------------------------------------------------- sizing
    let vw = 1;
    let vh = 1;
    let fovClose = 33;
    let fovWide = 33;
    let fovNight = 33;
    const fit = (aspect: number, w: number, h: number, dist: number) => THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(w / aspect, h) / 2 / dist));
    const resize = () => {
      vw = el.clientWidth;
      vh = el.clientHeight;
      renderer.setSize(vw, vh, false);
      composer.setSize(vw, vh);
      const aspect = vw / vh;
      camera.aspect = aspect;
      fovClose = fit(aspect, 5.8, 4.9, CLOSE.z - CRT.z);
      fovWide = fit(aspect, 17.5, 10.5, WIDE.z - WIDE_LOOK.z);
      fovNight = fit(aspect, 15.5, 9.5, NIGHT.z - NIGHT_LOOK.z);
      fullMat.uniforms.uAspect.value = aspect;
      world.camera.aspect = aspect;
      world.camera.fov = aspect < 0.8 ? 52 : 36;
      world.camera.updateProjectionMatrix();
    };
    let started = false;
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce && started) frame(now(), 0);
    });
    ro.observe(el);
    resize();

    // -------------------------------------------------------- interaction
    let ready = startReady || reduce;
    let booting = false;
    const t0 = performance.now() / 1000;
    const now = () => performance.now() / 1000 - t0;
    const shot = { pull: ready ? 1 : 0, slide: ready ? 1 : 0 };
    if (ready) screen.finish();
    const wake = () => {
      powerMat.color.set("#5dff9a");
      caseLedMat.color.set("#5dff9a");
    };
    if (ready) wake();
    // The canvas fills the screen and blocks touch scrolling (touch-none) so a finger can drag the
    // cable. Once the gate is past, hand vertical swipes back to the page, or phones can't scroll.
    const releaseTouch = () => {
      renderer.domElement.style.touchAction = "pan-y";
    };
    if (ready) releaseTouch();
    const pullBack = () => {
      sound.whoosh(2.4, false);
      gsap.to(shot, { slide: 1, duration: 0.9, ease: "power2.inOut", delay: 0.6 });
      gsap.to(shot, { pull: 1, duration: reduce ? 0 : 3.2, ease: "power2.inOut" });
    };

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let dragging = false;
    const toScreen = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(crtMesh)[0];
      if (!hit?.uv) return null;
      const [u, v] = barrel(hit.uv.x, hit.uv.y);
      return { x: u * SCREEN_W, y: (1 - v) * SCREEN_H };
    };
    const connect = () => {
      if (screen.state !== "gate") return;
      dragging = false;
      labelCursor("");
      screen.connect(now());
      booting = true;
      wake();
      releaseTouch();
      sound.plug();
      sound.power();
      onConnected();
    };
    const onDown = (e: PointerEvent) => {
      if (screen.state !== "gate" || (progress.current ?? 0) > 0.01) return;
      const p = toScreen(e);
      if (p && screen.nearPlug(p.x, p.y)) {
        dragging = true;
        renderer.domElement.setPointerCapture(e.pointerId);
      }
    };
    // the custom cursor reads data-cursor, so the plug gets a label like any other control
    const canvas = renderer.domElement;
    const labelCursor = (text: string) => {
      if (text) canvas.dataset.cursor = text;
      else delete canvas.dataset.cursor;
    };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      if (!dragging) {
        if (screen.state !== "gate" || (progress.current ?? 0) > 0.01) return labelCursor("");
        const over = e.target === canvas ? toScreen(e) : null;
        labelCursor(over && screen.nearPlug(over.x, over.y) ? "Drag" : "");
        return;
      }
      labelCursor("Plug in");
      const p = toScreen(e);
      if (p && screen.movePlug(p.x, p.y)) connect();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      labelCursor("");
      const from = { ...screen.plug };
      gsap.to(from, { x: 92, y: 150, duration: 0.5, ease: "power3.out", onUpdate: () => screen.movePlug(from.x, from.y) });
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);

    controlsRef.current = {
      connect: () => {
        if (screen.state !== "gate") return;
        const from = { ...screen.plug };
        gsap.to(from, { x: screen.target.x, y: screen.target.y, duration: reduce ? 0 : 0.9, ease: "power2.inOut", onUpdate: () => screen.movePlug(from.x, from.y), onComplete: connect });
      },
      skip: () => {
        if (screen.state === "gate") screen.connect(now());
        screen.finish();
        booting = false;
        ready = true;
        wake();
        releaseTouch();
        gsap.killTweensOf(shot);
        shot.pull = 1;
        shot.slide = 1;
      },
    };

    // ------------------------------------------------------------ frame
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const crtCenter = new THREE.Vector3(0, CRT.y, CRT.z);
    const lcdCenter = new THREE.Vector3(0, LCD.y, LCD.z);
    const CRT_DRIFT = WIDE.clone().lerp(crtCenter, 0.12);
    let last = now();
    let lastTyped = 0;
    let lastScreen = -1;
    let era = 0;

    const frame = (t: number, dt: number) => {
      const p = ready ? (progress.current ?? 0) : 0;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      if (booting) {
        const typed = screen.typed(t);
        if (typed - lastTyped >= 2) {
          sound.key();
          lastTyped = typed;
        }
        if (!screen.booting(t)) {
          booting = false;
          screen.finish();
          ready = true;
          sound.beep();
          pullBack();
          onBooted();
        }
      }

      if (p >= BEATS.worldFrom) {
        world.place(span(p, BEATS.worldFrom, BEATS.worldTo), finePointer && !reduce ? pointer : { x: 0, y: 0 });
        world.update(t, dt);
        renderer.render(world.scene, world.camera);
        return;
      }
      const inside = p >= BEATS.enter;
      if (inside) {
        fullMat.uniforms.uTime.value = t;
        renderer.render(fullScene, fullCam);
        return;
      }

      // era: retro until the CRT switches off, modern after the swap; the grade settles over a beat
      const nextEra = p >= BEATS.swap ? 1 : 0;
      if (nextEra !== era) {
        era = nextEra;
        retro.visible = era === 0;
        modern.visible = era === 1;
        renderer.shadowMap.needsUpdate = true;
      }
      const grade = era ? ease(span(p, BEATS.swap, BEATS.settle)) : 0;
      lampLight.intensity = THREE.MathUtils.lerp(ERA.lamp[0], ERA.lamp[1], grade);
      deskFill.intensity = THREE.MathUtils.lerp(ERA.fill[0], ERA.fill[1], grade);
      wallWash.intensity = THREE.MathUtils.lerp(ERA.wash[0], ERA.wash[1], grade);
      wallWash.color.copy(warmWash).lerp(coolWash, grade);
      hemi.intensity = THREE.MathUtils.lerp(ERA.hemi[0], ERA.hemi[1], grade);
      hemi.color.copy(warmHemi).lerp(coolHemi, grade);
      rim.intensity = THREE.MathUtils.lerp(ERA.rim[0], ERA.rim[1], grade);
      glow.material.opacity = THREE.MathUtils.lerp(ERA.glow[0], ERA.glow[1], grade) + Math.sin(t * 2.3) * 0.02 * (1 - grade);
      bulb.material.opacity = (1 - grade * 0.85) * (0.9 + Math.sin(t * 3.1) * 0.05);
      (room.background as THREE.Color).copy(warmBg).lerp(coolBg, grade);
      room.fog!.color.copy(room.background as THREE.Color);
      wallMat.color.copy(warmWall).lerp(coolWall, grade);
      dustMat.color.copy(warmDust).lerp(coolDust, grade);
      dustMat.opacity = 0.45 + grade * 0.35;
      screenLight.position.set(0, era ? LCD.y : CRT.y, 3.4);
      screenLight.color.set(era ? "#5b8cff" : "#9cc0ff");
      screenLight.intensity = !ready && screen.state === "gate" ? 1.6 : THREE.MathUtils.lerp(ERA.screen[0], ERA.screen[1], grade);

      // dust drifts; at night it falls slowly
      const pos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let y = pos.getY(i) - dt * (0.05 + grade * 0.25);
        if (y < 0) y += 8.5;
        pos.setY(i, y);
        pos.setX(i, pos.getX(i) + Math.sin(t * 0.3 + i) * dt * 0.05);
      }
      pos.needsUpdate = true;

      // screens
      if (era === 0) {
        if (screen.state !== "ready" || t - lastScreen >= 1 / 15) {
          screen.draw(t);
          lastScreen = t;
        }
        slides.draw(0, 1, ease(span(p, BEATS.slideSwap - 0.02, BEATS.slideSwap + 0.02)));
        crtMat.uniforms.uTime.value = t;
        crtMat.uniforms.uSlideMix.value = shot.slide;
        crtMat.uniforms.uCollapse.value = ease(span(p, BEATS.powerOff, BEATS.powerOff + 0.02));
        crtMat.uniforms.uPower.value = 1 - span(p, BEATS.powerOff + 0.015, BEATS.powerOff + 0.025);
      } else {
        lcdMat.uniforms.uTime.value = t;
        lcdMat.uniforms.uPower.value = ease(span(p, BEATS.swap, BEATS.swap + 0.02));
      }

      // camera
      const sway = finePointer && !reduce ? 1 : 0;
      let fov: number;
      let focusTarget: THREE.Vector3;
      if (era === 0) {
        const pull = ease(shot.pull);
        const drift = ease(span(p, 0, BEATS.powerOff));
        camPos.lerpVectors(CLOSE, WIDE, pull).lerp(CRT_DRIFT, drift * pull);
        camLook.lerpVectors(crtCenter, WIDE_LOOK, pull).lerp(crtCenter, drift * pull * 0.5);
        fov = THREE.MathUtils.lerp(fovClose, fovWide, pull);
        camPos.x += pointer.x * 0.45 * sway * (0.4 + pull * 0.8);
        camPos.y += pointer.y * 0.22 * sway * (0.4 + pull * 0.8);
        focusTarget = crtCenter;
      } else {
        const push = ease(span(p, BEATS.pushFrom, BEATS.diveFrom));
        const dive = Math.pow(span(p, BEATS.diveFrom, BEATS.enter), 1.5);
        camPos.copy(NIGHT).lerp(LCD_PUSH, push).lerp(LCD_FILL, dive);
        camLook.copy(NIGHT_LOOK).lerp(lcdCenter, Math.max(push, dive));
        const near = fit(vw / vh, LCD.w * 0.92, LCD.h * 0.92, LCD_FILL.z - LCD.z);
        fov = THREE.MathUtils.lerp(THREE.MathUtils.lerp(fovNight, fovClose, push), near, dive);
        const s = sway * (1 - dive);
        camPos.x += pointer.x * 0.5 * s;
        camPos.y += pointer.y * 0.22 * s;
        focusTarget = lcdCenter;
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      bokehUniforms.focus.value = camera.position.distanceTo(focusTarget);

      if (useBokeh) composer.render(dt);
      else renderer.render(room, camera);
    };

    // ------------------------------------------------- adaptive quality
    // Watch real frame times. If the device can't hold ~45 fps, drop the costliest extras one at a
    // time: first the depth-of-field pass, then render resolution (twice). Never steps back up,
    // so quality doesn't flicker.
    let useBokeh = desktop && !reduce;
    let level = 0;
    const MAX_LEVEL = 3;
    let sampleSum = 0;
    let sampleCount = 0;
    let warmUntil = now() + 2.5; // ignore the first moments: loading, decoding, the loader lifting
    const degrade = () => {
      level++;
      if (useBokeh) useBokeh = false;
      else {
        pixelRatio *= 0.8;
        renderer.setPixelRatio(pixelRatio);
        composer.setPixelRatio(pixelRatio);
        resize();
      }
      if (level === MAX_LEVEL) dust.visible = false;
    };
    const measure = (dt: number) => {
      if (level >= MAX_LEVEL || now() < warmUntil) return;
      sampleSum += dt;
      if (++sampleCount < 90) return;
      if (sampleSum / sampleCount > 1 / 45) {
        degrade();
        warmUntil = now() + 1; // let the new setting settle before judging again
      }
      sampleSum = 0;
      sampleCount = 0;
    };

    // ------------------------------------------------- shader warm-up
    // The first time a scene is drawn, the GPU compiles its shaders and uploads its meshes, which
    // froze the page for up to half a second mid-scroll (entering the digital world, the era swap).
    // Do that work ahead of time, in the background, while the visitor is still at the gate.
    let warmed = false;
    const warmUp = async () => {
      if (warmed) return;
      warmed = true;
      try {
        await renderer.compileAsync(room, camera);
        await renderer.compileAsync(world.scene, world.camera);
        await renderer.compileAsync(fullScene, fullCam);
        // (no off-screen test draw: drawing to a render target compiles different shader variants
        // from the screen's, which cost a long freeze on slow devices and were never used)
      } catch {
        /* warm-up is only an optimisation */
      }
    };
    // Safari has no requestIdleCallback; a short delay does the same job there
    const idle = (fn: () => void) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 1200));

    let raf = 0;
    let visible = true;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const t = now();
      const dt = Math.min(0.05, t - last);
      last = t;
      frame(t, dt);
      if (!reduce) measure(dt);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      last = now();
      if (visible && !document.hidden && !reduce) loop();
      else if (reduce) frame(now(), 0);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", resume);
    document.fonts?.ready.then(() => reduce && frame(now(), 0));
    started = true;
    resume();
    if (!reduce) idle(() => void warmUp());

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", resume);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      controlsRef.current = null;
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        (m as THREE.MeshStandardMaterial).map?.dispose();
        m.dispose();
      });
      keys.dispose();
      screen.dispose();
      slides.dispose();
      composer.dispose();
      world.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, startReady, controlsRef, onConnected, onBooted, onFail]);

  return <div ref={host} className="absolute inset-0" />;
}
