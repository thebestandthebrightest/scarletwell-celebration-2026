import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Row = { label: string; prior: string; current: string; emphasis?: boolean };

type Props = {
  eyebrow?: string;
  title: string;
  priorLabel: string;
  currentLabel: string;
  rows: Row[];
  caption?: string;
};

// Side-by-side year-over-year comparison. Neutral framing — no arrows, no
// "winner." A single optional row can be marked with `emphasis` for tasteful
// scarlet weighting (slightly larger type, a thin scarlet leader line) so a
// hero stat reads first without overpowering the rest.
export function ComparisonSlide({
  eyebrow,
  title,
  priorLabel,
  currentLabel,
  rows,
  caption,
}: Props) {
  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-5 font-serif text-headline text-ink font-medium max-w-[78vw]">
          {title}
        </h2>
        <div className="mt-5">
          <EditorialRule />
        </div>

        <div className="mt-10 grid grid-cols-[1fr_1fr_1fr] gap-x-12 max-w-[88vw]">
          {/* Header row */}
          <div></div>
          <div className="font-sans uppercase tracking-eyebrow text-eyebrow text-ink-mute font-semibold border-b border-ink-line pb-3">
            {priorLabel}
          </div>
          <div className="font-sans uppercase tracking-eyebrow text-eyebrow text-scarlet font-semibold border-b border-scarlet pb-3">
            {currentLabel}
          </div>

          {/* Body rows */}
          {rows.map((r) => (
            <RowBlock key={r.label} {...r} />
          ))}
        </div>

        {caption && (
          <p className="mt-8 font-sans text-body-lg text-ink-mute max-w-[60vw]">
            {caption}
          </p>
        )}
      </div>
    </SlideFrame>
  );
}

function RowBlock({ label, prior, current, emphasis }: Row) {
  if (emphasis) {
    return (
      <>
        <div className="pt-5 flex items-center">
          <span className="font-sans text-body-lg text-ink uppercase tracking-eyebrow text-[0.82rem] font-semibold border-l-2 border-scarlet pl-3">
            {label}
          </span>
        </div>
        <div className="pt-4 font-serif text-display tabular-nums text-ink-soft font-medium leading-none">
          {prior}
        </div>
        <div
          className="pt-3 font-serif tabular-nums text-scarlet font-semibold leading-none"
          style={{ fontSize: "clamp(3.5rem, 8vw, 8.5rem)" }}
        >
          {current}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="pt-6 font-sans text-body-lg text-ink-soft uppercase tracking-eyebrow text-[0.8rem] font-medium">
        {label}
      </div>
      <div className="pt-5 font-serif text-display tabular-nums text-ink font-medium leading-none">
        {prior}
      </div>
      <div className="pt-5 font-serif text-display tabular-nums text-scarlet font-medium leading-none">
        {current}
      </div>
    </>
  );
}
