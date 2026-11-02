import { Cursor } from "@/components/chrome/Cursor";
import { Hud } from "@/components/chrome/Hud";
import { Loader } from "@/components/chrome/Loader";
import { Nav } from "@/components/chrome/Nav";
import { SmoothScroll } from "@/components/chrome/SmoothScroll";
import { SoundFx } from "@/components/chrome/SoundFx";
import { About } from "@/components/chapters/About";
import { Destination } from "@/components/chapters/Destination";
import { Experience } from "@/components/chapters/Experience";
import { DesignWork } from "@/components/chapters/DesignWork";
import { Skills } from "@/components/chapters/Skills";
import { VideoWork } from "@/components/chapters/VideoWork";
import { WebWork } from "@/components/chapters/WebWork";
import { Story } from "@/components/story/Story";

export default function Home() {
  return (
    <SmoothScroll>
      <Loader />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Story />
        <About />
        <Experience />
        <WebWork />
        <DesignWork />
        <VideoWork />
        <Skills />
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
