import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Cycle = { cycleId: string; reach?: number | null; sessions?: number | null; note?: string };

type Props = {
  eyebrow?: string;
  title: string;
  cycles: Cycle[];
  caption?: string;
};

// Neutral repeat-program evolution: shows the program across cycles without ranking or comparing
// to other programs. Used for repeat grant recipients.
export function EvolutionSlide({ eyebrow, title, cycles, caption }: Props) {
  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-6 font-serif text-headline text-ink font-medium max-w-[70vw]">
          {title}
        </h2>
        <div className="mt-6"><EditorialRule /></div>
        <div className="mt-12 grid grid-cols-2 gap-12 max-w-[80vw]">
          {cycles.map((c) => (
            <div key={c.cycleId} className="border-t border-scarlet pt-6">
              <div className="font-sans uppercase tracking-eyebrow text-eyebrow text-scarlet font-semibold">
                {c.cycleId}
              </div>
              <div className="mt-6 flex gap-10">
                {c.reach != null && (
                  <div>
                    <div className="font-serif text-display-lg tabular-nums text-ink font-medium leading-none">
                      {c.reach}
                    </div>
                    <div className="mt-3 font-sans text-body-lg text-ink-mute uppercase tracking-eyebrow text-[0.8rem]">
                      Participants Reached
                    </div>
                  </div>
                )}
                {c.sessions != null && (
                  <div>
                    <div className="font-serif text-display-lg tabular-nums text-ink font-medium leading-none">
                      {c.sessions}
                    </div>
                    <div className="mt-3 font-sans text-body-lg text-ink-mute uppercase tracking-eyebrow text-[0.8rem]">
                      Sessions
                    </div>
                  </div>
                )}
              </div>
              {c.note && (
                <p className="mt-6 font-serif italic text-body-lg text-ink-soft">
                  {c.note}
                </p>
              )}
            </div>
          ))}
        </div>
        {caption && (
          <p className="mt-10 font-sans text-body-lg text-ink-mute max-w-[60vw]">
            {caption}
          </p>
        )}
      </div>
    </SlideFrame>
  );
}
