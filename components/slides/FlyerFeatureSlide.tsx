import Image from "next/image";
import { Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";
import type { SlideshowMediaAsset } from "@/lib/types";

type Props = {
  eyebrow?: string;
  flyer: SlideshowMediaAsset;
  photos?: SlideshowMediaAsset[];
};

export function FlyerFeatureSlide({ eyebrow, flyer, photos = [] }: Props) {
  const supporting = photos.filter((image) => image.kind === "photo").slice(0, 3);

  return (
    <SlideFrame hideLogo>
      <div className="flex-1 grid min-h-0 grid-cols-12 gap-8 items-center animate-fade-up">
        <div
          className={
            supporting.length
              ? "col-span-7 flex h-full items-center"
              : "col-span-6 col-start-4 flex h-full items-center"
          }
        >
          <div className="relative mx-auto h-full max-h-[44rem] w-full max-w-[92%]">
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

        {supporting.length > 0 && (
          <div className="col-span-5 flex h-full min-h-0 flex-col justify-center">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <div className="mt-5 grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2.5">
              {supporting.map((image, index) => (
                <div
                  key={image.src}
                  className={`relative overflow-hidden ${
                    index === 0 ? "col-span-2" : ""
                  }`}
                >
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    priority
                    unoptimized
                    sizes="35vw"
                    style={{ objectFit: "contain" }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {supporting.length === 0 && (
        <div className="absolute bottom-[5%] left-[6%] max-w-[44%] bg-cream/90 px-6 py-4">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        </div>
      )}
    </SlideFrame>
  );
}
