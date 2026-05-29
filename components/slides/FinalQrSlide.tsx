import Image from "next/image";
import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

export function FinalQrSlide() {
  return (
    <SlideFrame hideLogo>
      <div className="flex-1 grid grid-cols-12 gap-14 items-center animate-fade-up">
        <div className="col-span-7">
          <Eyebrow>ScarletWell</Eyebrow>
          <h2 className="mt-6 font-serif text-display text-ink font-medium max-w-[92%]">
            Thank you for building community with us.
          </h2>
          <div className="mt-8">
            <EditorialRule width="5rem" />
          </div>
          <p className="mt-8 max-w-[78%] font-sans text-body-lg text-ink-soft">
            Scan to learn more about ScarletWell programs, grants, and peer
            support opportunities.
          </p>
        </div>
        <div className="col-span-5 flex flex-col items-center">
          <div className="relative aspect-square w-[72%] max-w-[24rem] bg-white p-5 shadow-[0_28px_90px_rgba(26,26,26,0.14)]">
            <Image
              src="/qr/scarletwell-website-qr.png"
              alt="ScarletWell website QR code"
              fill
              priority
              unoptimized
              sizes="25rem"
              style={{ objectFit: "contain", padding: "1.1rem" }}
            />
          </div>
          <div className="mt-8 font-sans text-[0.9rem] uppercase tracking-eyebrow text-scarlet font-semibold">
            Scan to Learn More
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
