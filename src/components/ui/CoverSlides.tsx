"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";

/** `position` is an object-position class; screenshots default to their top-left, photos to the upper middle. `still` keeps a screenshot from drifting. */
type Picture = { src: string; alt: string; position?: string; still?: boolean };

/**
 * A cover with extra images: the first shows on its own, and each of the
 * others is one sideways swipe (or a tap on the arrow) further on. At the
 * last one, the arrow returns to the first.
 */
export function CoverSlides({
  first,
  second,
  more = [],
  sizes,
  priority = false,
  showWholeScreens = false,
  wrapSlide = (image) => image,
}: {
  first: Picture;
  second: Picture;
  /** slides after the second */
  more?: Picture[];
  sizes: string;
  priority?: boolean;
  /** show a screenshot whole (letterboxed) instead of cropping it, for the large project view */
  showWholeScreens?: boolean;
  /** wraps every slide after the first, e.g. to let it drift with the scroll */
  wrapSlide?: (image: ReactNode, picture: Picture) => ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const rest = [second, ...more];
  const total = rest.length + 1;
  const onLast = slide === total - 1;

  return (
    <div className="absolute inset-0">
      {/* sideways gestures scroll the cover natively; vertical ones keep moving the page */}
      <div
        ref={scroller}
        data-lenis-prevent-horizontal
        onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="absolute inset-0 flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="relative h-full w-full shrink-0 snap-start overflow-hidden">
          <Image src={first.src} alt={first.alt} fill sizes={sizes} priority={priority} className={showWholeScreens && (!first.position || first.position === "object-left-top") ? "object-contain" : `object-cover ${first.position ?? "object-left-top"}`} />
        </div>
        {rest.map((picture) => (
          <div key={picture.src} className="relative h-full w-full shrink-0 snap-start overflow-hidden">
            {wrapSlide(<Image src={picture.src} alt={picture.alt} fill sizes={sizes} className={`object-cover ${picture.position ?? "object-[50%_30%]"}`} />, picture)}
          </div>
        ))}
      </div>

      <button
        type="button"
        data-cursor={onLast ? "Back" : "Next"}
        aria-label={onLast ? "Back to the first image" : `See image ${slide + 2} of ${total}`}
        onClick={(e) => {
          e.stopPropagation();
          const el = scroller.current!;
          const target = el.children[onLast ? 0 : slide + 1] as HTMLElement;
          el.scrollTo({ left: target.offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
        }}
        className="hud absolute right-3 top-1/2 flex h-11 -translate-y-1/2 items-center gap-1.5 rounded-full bg-stage/85 px-3 text-white backdrop-blur-sm transition-colors hover:bg-stage"
      >
        {onLast && <ChevronLeft aria-hidden size={16} strokeWidth={1.75} />}
        <span aria-hidden>
          {slide + 1}/{total}
        </span>
        {!onLast && <ChevronRight aria-hidden size={16} strokeWidth={1.75} />}
      </button>
    </div>
  );
}
