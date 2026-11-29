# Aakash A — Portfolio

Portfolio for Aakash A: B.Tech AI & Data Science student, web developer, graphic designer and video editor. It opens with a short interactive film, then becomes an editorial portfolio. Placeholders are marked `TODO` in `src/lib/content.ts`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # builds plain files into out/ and previews them
```

## How it's put together

| Layer | Where | Owns |
| --- | --- | --- |
| Story (opening film) | `src/components/story/Story.tsx` | Scroll lock until the cable is plugged in, captions, skip, flash, title card |
| Story 3D | `src/components/story/StoryScene.tsx` | Dark room, CRT, cable drag on the curved screen, dive into the glass |
| CRT screen | `src/components/story/screen.ts` | Pixel-art canvas: gate, boot log, ready screen |
| Digital world | `src/components/story/digitalWorld.ts` | Chip gateway, racks, neural network, core; seen inside the screen, then full frame |
| Sections | `src/components/chapters/*` | About, Hackathons & projects (+ case study dialog), Web freelancing, Graphic design, Video editing, Skills, Contact + footer |
| Art | `src/components/art/Plate.tsx` | Project and principle illustrations drawn from theme tokens |
| Chrome | `src/components/chrome/*` | Wake-up loader, nav, cursors (pixel in the story, minimal after), sound glue, smooth scroll, bits counter |
| Content | `src/lib/content.ts` | Profile, story, about, projects, web clients, design pieces, videos, skills, links, credits (placeholders marked TODO) |

**Theme:** a single dark theme; the tokens live in `src/app/globals.css`.

**Motion rules:** GSAP is the only animation engine. Every section branches on `MQ.motion` / `MQ.reduce` / `MQ.desktop` from `src/lib/motion.ts`. With reduced motion the story is a single still frame with no gate.

**Hidden bits:** five small squares hidden across the page. Finding all five adds a note to the contact brief.


**Adding real work:** design pieces live in `public/work/design/` and are listed in `DESIGN_WORK`; videos are YouTube IDs in `VIDEOS` (both in `src/lib/content.ts`). Web client screenshots go in `public/work/web/`.

## Ads, enquiries and tracking

Service landing pages live at `/services/[slug]/`, generated from `SERVICES` in `src/lib/content.ts`. See [docs/meta-ads-setup.md](docs/meta-ads-setup.md) for the Meta Pixel, enquiry form, WhatsApp, deployment and launch steps, and `.env.example` for the settings.
