import * as THREE from "three";

/**
 * The monitor's screen, drawn as chunky pixel art on a tiny canvas and
 * sampled with nearest filtering. States: "gate" (drag the cable into the
 * socket), "boot" (typed boot log) and "ready" (HELLO, WORLD).
 */

export const SCREEN_W = 320;
export const SCREEN_H = 240;

export type ScreenState = "gate" | "boot" | "ready";

const CREAM = "#efe6d2";
const CORAL = "#f4c04d";
const STEEL = "#b8904f";
const BG_TOP = "#33261a";
const BG_BOTTOM = "#120d08";

const CHIP = { x: 92, y: 88 };
const SOCKET = { x: 200, y: 88 };
const PLUG_HOME = { x: 92, y: 150 };

const BOOT_LINES = [
  "> CABLE CONNECTED",
  "> LOADING CODE ............. OK",
  "> LOADING DESIGN ........... OK",
  "> LOADING VIDEO ............ OK",
];
export const BOOT_SECONDS = 3.4;

export function createScreen(fontFamily: string) {
  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const g = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;

  const plug = { ...PLUG_HOME };
  let state: ScreenState = "gate";
  let bootStart = 0;

  // pixel primitives: everything snaps to a 2px grid
  const px = (x: number, y: number, w = 2, h = 2) => g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h);
  const line = (x0: number, y0: number, x1: number, y1: number, dash = 0, offset = 0) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2;
    for (let i = 0; i <= steps; i++) {
      if (dash && Math.floor((i + offset) / dash) % 2) continue;
      px(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps);
    }
  };
  const rect = (x: number, y: number, w: number, h: number) => {
    line(x, y, x + w, y);
    line(x, y + h, x + w, y + h);
    line(x, y, x, y + h);
    line(x + w, y, x + w, y + h);
  };
  const text = (s: string, x: number, y: number, size: number, align: CanvasTextAlign = "center", color = CREAM) => {
    g.fillStyle = color;
    g.font = `${size}px ${fontFamily}`;
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  };

  const background = () => {
    const grad = g.createLinearGradient(0, 0, 0, SCREEN_H);
    grad.addColorStop(0, BG_TOP);
    grad.addColorStop(1, BG_BOTTOM);
    g.fillStyle = grad;
    g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  };

  const chip = () => {
    g.fillStyle = CREAM;
    rect(CHIP.x - 22, CHIP.y - 22, 44, 44);
    for (let i = 0; i < 5; i++) {
      const o = -16 + i * 8;
      line(CHIP.x - 30, CHIP.y + o, CHIP.x - 24, CHIP.y + o);
      line(CHIP.x + 24, CHIP.y + o, CHIP.x + 30, CHIP.y + o);
      line(CHIP.x + o, CHIP.y - 30, CHIP.x + o, CHIP.y - 24);
    }
    g.fillStyle = "#4d3418";
    g.fillRect(CHIP.x - 18, CHIP.y - 18, 37, 37);
    text("</>", CHIP.x + 1, CHIP.y + 1, 22, "center", CORAL);
  };

  const network = () => {
    const cols = [
      [230, [70, 88, 106]],
      [254, [62, 78, 98, 114]],
      [278, [74, 102]],
    ] as const;
    g.fillStyle = STEEL;
    for (let c = 0; c < cols.length - 1; c++)
      for (const ya of cols[c][1]) for (const yb of cols[c + 1][1]) line(cols[c][0], ya, cols[c + 1][0], yb, 2);
    g.fillStyle = CREAM;
    for (const [x, ys] of cols) for (const y of ys) g.fillRect(x - 3, y - 3, 6, 6);
  };

  const cable = () => {
    // pixel bezier from the chip's bottom pin to the back of the plug
    g.fillStyle = CREAM;
    const sx = CHIP.x;
    const sy = CHIP.y + 30;
    const ex = plug.x - 12;
    const ey = plug.y;
    const c1x = sx;
    const c1y = sy + 50;
    const c2x = ex - 40;
    const c2y = ey;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const u = 1 - t;
      px(u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * ex, u * u * u * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * ey);
    }
  };

  const plugShape = (blinkOn: boolean) => {
    g.fillStyle = CREAM;
    g.fillRect(plug.x - 12, plug.y - 8, 20, 16);
    g.fillStyle = CORAL;
    g.fillRect(plug.x - 10, plug.y - 6, 16, 12);
    g.fillStyle = CREAM;
    g.fillRect(plug.x + 8, plug.y - 4, 6, 3);
    g.fillRect(plug.x + 8, plug.y + 1, 6, 3);
    if (blinkOn) {
      g.fillStyle = CORAL;
      rect(plug.x - 18, plug.y - 14, 36, 28);
    }
  };

  const drawGate = (t: number) => {
    background();
    chip();
    network();
    // marching dashed arrow toward the socket
    g.fillStyle = STEEL;
    line(128, SOCKET.y, 186, SOCKET.y, 3, Math.floor(-t * 8));
    line(180, SOCKET.y - 6, 186, SOCKET.y);
    line(180, SOCKET.y + 6, 186, SOCKET.y);
    g.fillStyle = STEEL;
    rect(SOCKET.x - 6, SOCKET.y - 10, 12, 20);
    cable();
    plugShape(Math.floor(t * 2) % 2 === 0);
    text("DRAG THE CABLE", SCREEN_W / 2, 178, 36);
    text("TO SWITCH IT ON", SCREEN_W / 2, 204, 24, "center", "#e0d0b4");
  };

  const drawBoot = (elapsed: number) => {
    background();
    const chars = Math.floor(elapsed * 46);
    let used = 0;
    BOOT_LINES.forEach((l, i) => {
      const shown = l.slice(0, Math.max(0, chars - used));
      used += l.length + 4;
      if (shown) text(shown, 22, 34 + i * 20, 20, "left", i === 0 ? CORAL : CREAM);
    });
    const p = Math.min(1, elapsed / (BOOT_SECONDS - 0.6));
    g.fillStyle = STEEL;
    rect(22, 128, 276, 12);
    g.fillStyle = CORAL;
    g.fillRect(26, 132, Math.round((268 * p) / 4) * 4, 5);
    if (elapsed > BOOT_SECONDS - 0.8) text("HELLO, WORLD.", SCREEN_W / 2, 180, 40);
  };

  const drawReady = (t: number) => {
    background();
    text("HELLO, WORLD.", SCREEN_W / 2, 104, 44);
    text("A STORY ABOUT MAKING THINGS", SCREEN_W / 2, 138, 18, "center", "#e0d0b4");
    if (Math.floor(t * 1.6) % 2 === 0) text("SCROLL TO ENTER  v", SCREEN_W / 2, 186, 22, "center", CORAL);
  };

  return {
    canvas,
    texture,
    get state() {
      return state;
    },
    draw(t: number) {
      if (state === "gate") drawGate(t);
      else if (state === "boot") drawBoot(t - bootStart);
      else drawReady(t);
      texture.needsUpdate = true;
    },
    /** characters of the boot log typed so far (drives the key-click sound) */
    typed(t: number) {
      return state === "boot" ? Math.floor((t - bootStart) * 46) : 0;
    },
    /** true while the boot log is still typing */
    booting(t: number) {
      return state === "boot" && t - bootStart < BOOT_SECONDS;
    },
    nearPlug(x: number, y: number) {
      return Math.hypot(x - plug.x, y - plug.y) < 24;
    },
    movePlug(x: number, y: number) {
      plug.x = Math.min(SCREEN_W - 16, Math.max(16, x));
      plug.y = Math.min(SCREEN_H - 12, Math.max(12, y));
      return Math.hypot(plug.x + 10 - SOCKET.x, plug.y - SOCKET.y) < 16;
    },
    /** where the plug must go, for the keyboard path */
    target: { x: SOCKET.x - 10, y: SOCKET.y },
    plug,
    resetPlug() {
      Object.assign(plug, PLUG_HOME);
    },
    connect(t: number) {
      plug.x = SOCKET.x - 10;
      plug.y = SOCKET.y;
      state = "boot";
      bootStart = t;
    },
    finish() {
      state = "ready";
    },
    dispose() {
      texture.dispose();
    },
  };
}

export type Screen = ReturnType<typeof createScreen>;
