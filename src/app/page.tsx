import { Cursor } from "@/components/chrome/Cursor";
import { Hud } from "@/components/chrome/Hud";
import { Loader } from "@/components/chrome/Loader";
import { Nav } from "@/components/chrome/Nav";
import { SmoothScroll } from "@/components/chrome/SmoothScroll";
import { SoundFx } from "@/components/chrome/SoundFx";
import { About } from "@/components/chapters/About";
import { Destination } from "@/components/chapters/Destination";
import { Experience } from "@/components/chapters/Experience";
import { Numbers } from "@/components/chapters/Numbers";
import { Vision } from "@/components/chapters/Vision";
import { Story } from "@/components/story/Story";

export default function Home() {
  return (
    <SmoothScroll>
      <Loader />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Story />
        <About />
        <Numbers />
        <Experience />
        <Vision />
        <Destination />
      </main>
      {/* mounted after <main> so their ScrollTriggers are created after the chapters' pins */}
      <Hud />
      <Cursor />
      <SoundFx />
      <div aria-hidden className="grain" />
    </SmoothScroll>
  );
}
