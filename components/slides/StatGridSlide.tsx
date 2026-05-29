import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Stat = { value: string; label: string; caption?: string };

type Props = {
  eyebrow?: string;
  title: string;
  stats: Stat[];
};

export function StatGridSlide({ eyebrow, title, stats }: Props) {
  const cols = stats.length <= 2 ? "grid-cols-2" : stats.length === 3 ? "grid-cols-3" : "grid-cols-4";
  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="font-serif text-headline mt-6 text-ink font-medium max-w-[70vw]">
          {title}
        </h2>
        <div className="mt-8">
          <EditorialRule />
        </div>
        <div className={`mt-12 grid ${cols} gap-x-12 gap-y-12`}>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <div className="font-serif text-display font-medium tabular-nums text-scarlet leading-none">
                {s.value}
              </div>
              <div className="mt-4 font-sans text-body-lg text-ink uppercase tracking-eyebrow font-medium text-[0.85rem]">
                {s.label}
              </div>
              {s.caption && (
                <div className="mt-2 font-sans text-ink-mute text-base">
                  {s.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}
