import Image from "next/image";
import { Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";
import type { SlideshowMediaAsset } from "@/lib/types";

type Props = {
  eyebrow?: string;
  images: SlideshowMediaAsset[];
};

export function ImageCollageSlide({ eyebrow, images }: Props) {
  const photos = images.filter((image) => image.kind === "photo").slice(0, 4);
  if (photos.length <= 0) return null;

  if (photos.length === 1) {
    return (
      <SlideFrame hideLogo>
        <SingleImage eyebrow={eyebrow} image={photos[0]} />
      </SlideFrame>
    );
  }

  if (photos.length === 2) {
    return (
      <SlideFrame hideLogo>
        <div className="absolute inset-[6%] grid grid-cols-2 gap-5 bg-cream">
          {photos.map((image) => (
            <ImagePanel key={image.src} image={image} />
          ))}
        </div>
        <VisualLabel eyebrow={eyebrow} />
      </SlideFrame>
    );
  }

  return (
    <SlideFrame hideLogo>
      <div className="absolute inset-[6%] grid grid-cols-12 grid-rows-6 gap-3 bg-cream">
        {photos.slice(0, 6).map((image, index) => (
          <div key={image.src} className={`relative overflow-hidden ${tileClass(index, photos.length)}`}>
            <ImagePanel image={image} />
          </div>
        ))}
      </div>
      <VisualLabel eyebrow={eyebrow} />
    </SlideFrame>
  );
}

function SingleImage({
  eyebrow,
  image,
}: {
  eyebrow?: string;
  image: SlideshowMediaAsset;
}) {
  return (
    <>
      <div className="absolute inset-[6%]">
        <Image
          src={image.src}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{ objectFit: "contain" }}
        />
      </div>
      <VisualLabel eyebrow={eyebrow} />
    </>
  );
}

function VisualLabel({ eyebrow }: { eyebrow?: string }) {
  return (
    <div className="absolute z-20 bottom-[5%] left-[6%] max-w-[44%] bg-cream/90 px-6 py-4 animate-fade-up">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
    </div>
  );
}

function ImagePanel({ image }: { image: SlideshowMediaAsset }) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <Image
        src={image.src}
        alt=""
        fill
        priority
        unoptimized
        sizes="60vw"
        style={{ objectFit: "contain" }}
      />
    </div>
  );
}

function tileClass(index: number, count: number): string {
  if (count === 3) {
    return [
      "col-span-7 row-span-6",
      "col-span-5 row-span-3",
      "col-span-5 row-span-3",
    ][index];
  }
  if (count === 4) {
    return [
      "col-span-7 row-span-6",
      "col-span-5 row-span-2",
      "col-span-5 row-span-2",
      "col-span-5 row-span-2",
    ][index];
  }
  return [
    "col-span-7 row-span-4",
    "col-span-5 row-span-3",
    "col-span-5 row-span-3",
    "col-span-4 row-span-2",
    "col-span-4 row-span-2",
    "col-span-4 row-span-2",
  ][index];
}
