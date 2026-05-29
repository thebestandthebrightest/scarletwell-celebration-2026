import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Bar = { label: string; value: number; display?: string };

type Props = {
  eyebrow?: string;
  title: string;
  insight?: string;
  bars: Bar[];
  unit?: string;
};

// Minimal horizontal bar chart. Large bars, big labels — readable from across a room.
export function SimpleBarSlide({ eyebrow, title, insight, bars, unit }: Props) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-6 font-serif text-headline text-ink font-medium max-w-[78vw]">
          {title}
        </h2>
        <div className="mt-6">
          <EditorialRule />
        </div>
        {insight && (
          <p className="mt-5 font-sans text-body-lg text-ink-mute max-w-[60vw]">
            {insight}
          </p>
        )}
        <div className="mt-8 flex flex-col gap-4 max-w-[88vw]">
          {bars.map((b) => {
            const pct = (b.value / max) * 100;
            return (
              <div key={b.label} className="grid grid-cols-12 items-center gap-6">
                <div className="col-span-3 font-sans text-body-lg text-ink-soft font-medium tracking-tight">
                  {b.label}
                </div>
                <div className="col-span-7 h-6 bg-cream-deep relative">
                  <div
                    className="h-full bg-scarlet"
                    style={{ width: `${pct}%`, transition: "width 1.2s ease" }}
                  />
                </div>
                <div className="col-span-2 font-serif tabular-nums text-title font-medium text-ink">
                  {b.display ?? b.value}
                  {unit ? <span className="text-ink-mute text-base ml-1">{unit}</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SlideFrame>
  );
}
