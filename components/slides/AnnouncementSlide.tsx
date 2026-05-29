import Image from "next/image";
import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";
import type { SlideshowMediaAsset } from "@/lib/types";

type Props = {
  flyer?: SlideshowMediaAsset | null;
};

export function AnnouncementSlide({ flyer }: Props) {
  if (flyer) {
    return (
      <SlideFrame hideLogo>
        <div className="flex-1 grid grid-cols-12 gap-12 items-center animate-fade-up">
          <div className="col-span-5">
            <Eyebrow>Next Peer Support Leader Training</Eyebrow>
            <h2 className="mt-6 font-serif text-headline text-ink font-medium">
              The next cohort begins soon.
            </h2>
            <div className="mt-7">
              <EditorialRule />
            </div>
            <p className="mt-7 font-sans text-body-lg text-ink-soft max-w-[86%]">
              Faculty and staff are invited to keep building a culture of care,
              listening, and connection across Rutgers-New Brunswick.
            </p>
          </div>
          <div className="col-span-7">
            <div className="relative ml-auto h-[86%] min-h-[36rem] w-full max-w-[74%] bg-white shadow-[0_30px_90px_rgba(26,26,26,0.16)]">
              <Image
                src={flyer.src}
                alt=""
                fill
                priority
                unoptimized
                sizes="48vw"
                style={{ objectFit: "contain" }}
              />
            </div>
          </div>
        </div>
      </SlideFrame>
    );
  }

  return (
    <SlideFrame background="scarlet" hideLogo>
      <div className="flex-1 flex flex-col justify-center items-center text-center animate-fade-up">
        <Eyebrow color="cream">Next Peer Support Leader Training</Eyebrow>
        <h2 className="mt-7 font-serif text-display text-cream font-medium max-w-[76%]">
          The next cohort begins soon.
        </h2>
        <div className="mt-8">
          <EditorialRule width="6rem" />
        </div>
        <p className="mt-8 font-sans text-body-lg text-cream/86 max-w-[52%]">
          Faculty and staff are invited to keep building a culture of care,
          listening, and connection across Rutgers-New Brunswick.
        </p>
      </div>
    </SlideFrame>
  );
}
