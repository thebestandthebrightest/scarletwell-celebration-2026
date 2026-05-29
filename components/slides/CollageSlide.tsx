import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Tile = { label: string; sublabel?: string };

type Props = {
  eyebrow?: string;
  title: string;
  tiles: Tile[];
};

// Editorial typographic collage. Picks column count and font size so that
// every tile fits comfortably without truncation. Used for cohort rosters
// and the all-programs interlude.
export function CollageSlide({ eyebrow, title, tiles }: Props) {
  const cols =
    tiles.length <= 6
      ? 2
      : tiles.length <= 12
        ? 3
        : tiles.length <= 24
          ? 4
          : 5;

  // Drop font size when the tile count is high so names don't crowd
  const nameClass =
    tiles.length <= 12
      ? "text-title"
      : tiles.length <= 24
        ? "text-[1.5rem] leading-tight"
        : "text-[1.25rem] leading-tight";

  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-5 font-serif text-headline text-ink font-medium max-w-[70vw]">
          {title}
        </h2>
        <div className="mt-5">
          <EditorialRule />
        </div>
        <div
          className="mt-6 grid gap-x-10 gap-y-4"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {tiles.map((t, i) => (
            <div key={i} className="border-t border-ink-line pt-3">
              <div
                className={`font-serif font-medium text-ink ${nameClass} break-words`}
              >
                {t.label}
              </div>
              {t.sublabel && (
                <div className="mt-1 font-sans text-sm text-ink-mute leading-snug">
                  {t.sublabel}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}
