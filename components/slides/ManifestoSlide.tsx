import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  eyebrow?: string;
  title: string;
  body: string;
};

// For thematic, narrative slides between sections. Editorial spread feel.
export function ManifestoSlide({ eyebrow, title, body }: Props) {
  return (
    <SlideFrame background="cream-deep">
      <div className="flex-1 flex flex-col justify-center animate-fade-up max-w-[82%]">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-5 font-serif font-medium text-ink leading-[1.02] text-[6.9rem]">
          {title}
        </h2>
        <div className="mt-7"><EditorialRule width="6rem" /></div>
        <p className="mt-5 font-serif text-[3.1rem] text-ink-soft font-light max-w-[74%] leading-[1.08]">
          {body}
        </p>
      </div>
    </SlideFrame>
  );
}
