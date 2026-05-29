import { Slideshow } from "@/components/Slideshow";
import { loadAll } from "@/lib/data";
import { buildSlides } from "@/slides/buildSlides";

export const dynamic = "force-dynamic";

export default function Page() {
  const data = loadAll();
  const slides = buildSlides(data);
  return (
    <Slideshow
      slides={slides.map((s) => ({
        node: s.node,
        durationSeconds: s.durationSeconds,
      }))}
      defaultLoopSeconds={data.config.loopSeconds}
      transitionMs={data.config.transitionMs}
    />
  );
}
