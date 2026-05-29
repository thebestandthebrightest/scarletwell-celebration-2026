import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  eyebrow?: string;
  quote: string;
  attribution: string;
  context?: string;
};

export function QuoteSlide({ eyebrow, quote, attribution, context }: Props) {
  const cleanedQuote = cleanQuote(quote);
  const quoteSize = quoteFontSize(cleanedQuote);
  return (
    <SlideFrame hideLogo>
      <div className="flex-1 flex flex-col justify-center animate-fade-up max-w-[96%]">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <blockquote
          className="mt-7 font-serif font-light text-ink leading-[1.14] max-w-[92%]"
          style={{ fontSize: quoteSize }}
        >
          {cleanedQuote}
        </blockquote>
        <div className="mt-6">
          <EditorialRule />
          <div className="mt-4 font-sans uppercase tracking-eyebrow text-ink-soft font-semibold text-[1rem] leading-snug">
            {attribution}
          </div>
          {context && (
            <div className="mt-2 font-sans text-base text-ink-mute">{context}</div>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}

function cleanQuote(quote: string): string {
  return quote.trim().replace(/^["'“”]+/, "").replace(/["'“”]+$/, "").trim();
}

function quoteFontSize(quote: string): string {
  if (quote.length > 560) return "1.78rem";
  if (quote.length > 420) return "1.95rem";
  if (quote.length > 280) return "2.18rem";
  if (quote.length > 180) return "2.42rem";
  return "2.62rem";
}
