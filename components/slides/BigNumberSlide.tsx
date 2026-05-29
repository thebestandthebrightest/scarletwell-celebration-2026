import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  eyebrow?: string;
  value: string;
  label: string;
  caption?: string;
};

export function BigNumberSlide({ eyebrow, value, label, caption }: Props) {
  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <div className="mt-8 font-serif text-display-xl font-medium tabular-nums text-scarlet leading-none">
          {value}
        </div>
        <div className="mt-10 max-w-[64vw]">
          <EditorialRule />
          <p className="mt-6 font-serif text-headline text-ink font-light">
            {label}
          </p>
          {caption && (
            <p className="mt-6 font-sans text-body-lg text-ink-mute max-w-[55vw]">
              {caption}
            </p>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}
