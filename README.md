# Aakash A — Portfolio

Student portfolio for Aakash A (B.Tech Artificial Intelligence & Data Science, pre-final year). It opens with a short interactive film, then becomes an editorial portfolio. Placeholders are marked `TODO` in `src/lib/content.ts`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## How it's put together

| Layer | Where | Owns |
| --- | --- | --- |
| Story (opening film) | `src/components/story/Story.tsx` | Scroll lock until the cable is plugged in, captions, skip, flash, title card |
| Story 3D | `src/components/story/StoryScene.tsx` | Dark room, CRT, cable drag on the curved screen, dive into the glass |
| CRT screen | `src/components/story/screen.ts` | Pixel-art canvas: gate, boot log, ready screen |
| Digital world | `src/components/story/digitalWorld.ts` | Chip gateway, racks, neural network, core; seen inside the screen, then full frame |
| Sections | `src/components/chapters/*` | About, Numbers, Work (+ case study dialog), Approach, Contact + footer |
| Art | `src/components/art/Plate.tsx` | Project and principle illustrations drawn from theme tokens |
| Chrome | `src/components/chrome/*` | Wake-up loader, nav, cursors (pixel in the story, minimal after), sound glue, smooth scroll, bits counter |
| Content | `src/lib/content.ts` | Profile, story captions, numbers, projects, principles, timeline, links, credits |

**Theme:** a single dark theme; the tokens live in `src/app/globals.css`.

**Motion rules:** GSAP is the only animation engine. Every section branches on `MQ.motion` / `MQ.reduce` / `MQ.desktop` from `src/lib/motion.ts`. With reduced motion the story is a single still frame with no gate.

**Hidden bits:** five small squares hidden across the page. Finding all five adds a note to the contact brief.

