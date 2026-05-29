import Image from "next/image";
import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Stat = { value: string; label: string; caption?: string };

type Props = {
  eyebrow?: string;
  title: string;
  stats: Stat[];
  note?: string;
  showTinyQr?: boolean;
};

export function KpiSlide({ eyebrow, title, stats, note, showTinyQr = false }: Props) {
  const cols =
    stats.length <= 2 ? "grid-cols-2" : stats.length === 3 ? "grid-cols-3" : "grid-cols-4";

  return (
    <SlideFrame>
      <div className="flex-1 flex flex-col justify-center animate-fade-up">
        <div className="grid grid-cols-12 gap-10 items-start">
          <div className={showTinyQr ? "col-span-10" : "col-span-12"}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 className="font-serif text-headline mt-6 text-ink font-medium max-w-[72vw]">
              {title}
            </h2>
            <div className="mt-8">
              <EditorialRule />
            </div>
          </div>
          {showTinyQr && (
            <div className="col-span-2 justify-self-end text-center">
              <div className="relative h-[8.5rem] w-[8.5rem] bg-white p-2 shadow-[0_18px_50px_rgba(26,26,26,0.08)]">
                <Image
                  src="/qr/scarletwell-website-qr.png"
                  alt="ScarletWell website QR code"
                  fill
                  sizes="9rem"
                  style={{ objectFit: "contain", padding: "0.35rem" }}
                />
              </div>
              <div className="mt-3 font-sans text-[0.72rem] uppercase tracking-eyebrow text-ink-mute font-semibold">
                Learn More
              </div>
            </div>
          )}
        </div>

        <div className={`mt-12 grid ${cols} gap-x-12 gap-y-10`}>
          {stats.map((s) => (
            <div key={s.label} className="border-t border-ink-line pt-5">
              <div className="font-serif text-display font-medium tabular-nums text-scarlet leading-none">
                {s.value}
              </div>
              <div className="mt-4 font-sans text-[0.83rem] text-ink uppercase tracking-eyebrow font-semibold leading-tight">
                {s.label}
              </div>
              {s.caption && (
                <div className="mt-2 font-sans text-base text-ink-mute leading-snug">
                  {s.caption}
                </div>
              )}
            </div>
          ))}
        </div>
        {note && (
          <p className="mt-10 max-w-[62vw] font-sans text-base text-ink-mute">
            {note}
          </p>
        )}
      </div>
    </SlideFrame>
  );
}
