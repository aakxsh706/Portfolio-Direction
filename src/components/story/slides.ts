import * as THREE from "three";

/**
 * Story slides shown on the monitor once the AI is awake: a small speech-
 * bubble tag over a big condensed headline, with giant ghost letters behind,
 * drawn at a higher resolution than the pixel UI so the type stays crisp.
 */

export type Slide = { tag: string; text: string };

const W = 1024;
const H = 768;

export function createSlides(slides: Slide[], display: string, sans: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let key = "";

  const wrap = (text: string, max: number) => {
    const words = text.toUpperCase().split(" ");
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (g.measureText(next).width > max && line) {
        lines.push(line);
        line = w;
      } else line = next;
    }
    lines.push(line);
    return lines;
  };

  const drawSlide = (s: Slide, alpha: number) => {
    if (alpha <= 0) return;
    g.globalAlpha = alpha;

    // the tag: a rounded bubble with a little tail
    g.font = `500 40px ${sans}`;
    const tw = g.measureText(s.tag).width;
    const x = 110;
    const y = 214;
    g.fillStyle = "#f4c04d";
    g.beginPath();
    g.roundRect(x, y, tw + 52, 64, 32);
    g.fill();
    g.beginPath();
    g.moveTo(x + tw + 22, y + 56);
    g.lineTo(x + tw + 56, y + 84);
    g.lineTo(x + tw + 44, y + 50);
    g.fill();
    g.fillStyle = "#120d08";
    g.textBaseline = "middle";
    g.textAlign = "left";
    g.fillText(s.tag, x + 26, y + 33);

    // the line, in big condensed capitals
    g.font = `128px ${display}`;
    g.fillStyle = "#f3ead8";
    g.textBaseline = "alphabetic";
    wrap(s.text, 800).forEach((l, i) => g.fillText(l, x, 418 + i * 122));
    g.globalAlpha = 1;
  };

  return {
    texture,
    /** crossfade from slide a to slide b; redraws only when something changed */
    draw(a: number, b: number, mix: number) {
      const k = `${a}|${b}|${mix.toFixed(3)}`;
      if (k === key) return;
      key = k;
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#33261a");
      grad.addColorStop(1, "#120d08");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      // ghost letters
      g.font = `440px ${display}`;
      g.fillStyle = "rgba(205, 152, 69, 0.18)";
      g.textBaseline = "alphabetic";
      g.textAlign = "left";
      g.fillText("HELLO", -30, 420);
      g.fillText("WORLD", 250, 860);
      drawSlide(slides[a], 1 - mix);
      if (b !== a) drawSlide(slides[b], mix);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}
