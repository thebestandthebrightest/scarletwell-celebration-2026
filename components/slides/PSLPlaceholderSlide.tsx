import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  cohortName: string;
};

export function PSLPlaceholderSlide({ cohortName }: Props) {
  return (
    <SlideFrame background="cream-deep">
      <div className="flex-1 flex flex-col justify-center animate-fade-up max-w-[76%]">
        <Eyebrow>Peer Support Leaders</Eyebrow>
        <h2 className="mt-6 font-serif text-display text-ink font-medium">
          A community of colleagues learning to listen, support, and connect.
        </h2>
        <div className="mt-8">
          <EditorialRule width="5rem" />
        </div>
        <p className="mt-8 font-sans text-body-lg text-ink-soft max-w-[54%]">
          {cohortName}
        </p>
      </div>
    </SlideFrame>
  );
}
