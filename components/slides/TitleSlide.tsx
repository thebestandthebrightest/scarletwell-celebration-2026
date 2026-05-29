import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  variant?: "primary" | "section" | "thanks";
};

export function TitleSlide({
  eyebrow,
  title,
  subtitle,
  meta,
  variant = "primary",
}: Props) {
  const isPrimary = variant === "primary";
  return (
    <SlideFrame background={isPrimary ? "cream-deep" : "cream"} hideLogo={isPrimary}>
      <div className="flex-1 flex flex-col justify-center max-w-[80%] animate-fade-up">
        {eyebrow && <Eyebrow color="scarlet">{eyebrow}</Eyebrow>}
        <h1
          className={`font-serif font-medium text-ink mt-8 ${
            isPrimary ? "text-display-lg" : "text-display"
          }`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="font-serif text-ink-soft text-headline mt-6 max-w-[72%] font-light leading-snug">
            {subtitle}
          </p>
        )}
        {meta && (
          <div className="mt-10">
            <EditorialRule />
            <p className="mt-4 font-sans text-body-lg text-ink-mute">{meta}</p>
          </div>
        )}
      </div>
    </SlideFrame>
  );
}
