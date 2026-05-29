import Image from "next/image";
import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Roster = {
  primaryLead?: string | null;
  leads?: string[];
  sponsors?: string[];
  members?: string[];
  leadAffiliation?: string | null;
};

type Props = {
  award: string;
  name: string;
  subtitle?: string;
  org?: string;
  roster?: Roster;
  quote?: string;
  photoSrc?: string | null;
  kind?: "person" | "team";
  // When true (PSL recognition), the quote becomes the centerpiece —
  // larger type, no roster grid, role and label sit small around it.
  quoteAsCenterpiece?: boolean;
};

export function RecognitionSlide({
  award,
  name,
  subtitle,
  org,
  roster,
  quote,
  photoSrc,
  kind = "person",
  quoteAsCenterpiece = false,
}: Props) {
  const hasPhoto = !!photoSrc;
  const rosterBlocks = roster ? buildRosterBlocks(roster) : [];
  const totalRosterCount = rosterBlocks.reduce((s, b) => s + b.names.length, 0);

  const affiliation =
    roster?.leadAffiliation && !subtitle && !org ? roster.leadAffiliation : org;

  const titleSize =
    name.length > 38
      ? "text-headline"
      : name.length > 22
        ? "text-display"
        : "text-display-lg";

  if (quoteAsCenterpiece) {
    return <QuoteCentricLayout
      award={award}
      name={name}
      subtitle={subtitle}
      affiliation={affiliation}
      quote={quote}
      photoSrc={photoSrc}
      kind={kind}
    />;
  }

  // Standard (team / grant recognition) layout
  return (
    <SlideFrame>
      <div className="flex-1 grid grid-cols-12 gap-10 items-stretch animate-fade-up py-2">
        <div className="col-span-4 flex items-center justify-center">
          {hasPhoto ? (
            <div className="relative w-full aspect-[4/5] bg-cream-deep overflow-hidden">
              <Image
                src={photoSrc!}
                alt=""
                fill
                priority
                sizes="40vw"
                style={{ objectFit: "cover" }}
              />
            </div>
          ) : (
            <div className="relative w-full aspect-[4/5] bg-cream-deep flex items-center justify-center border-t border-b border-scarlet">
              <div className="font-serif text-[12rem] leading-none text-scarlet/90 select-none">
                {monogram(name, kind)}
              </div>
            </div>
          )}
        </div>

        <div className="col-span-8 flex flex-col justify-center min-w-0">
          <Eyebrow color="scarlet">{award}</Eyebrow>
          <h2 className={`mt-5 font-serif font-medium text-ink ${titleSize} leading-[1.02]`}>
            {name}
          </h2>
          {(subtitle || affiliation) && (
            <p className="mt-4 font-sans text-body-lg text-ink-soft">
              {[subtitle, affiliation].filter(Boolean).join(" · ")}
            </p>
          )}

          <div className="mt-6"><EditorialRule /></div>

          {rosterBlocks.length > 0 && (() => {
            const isDense = totalRosterCount > 4 || rosterBlocks.length >= 3;
            const colsClass = rosterBlocks.length >= 3
              ? "grid-cols-3"
              : rosterBlocks.length === 2
                ? "grid-cols-2"
                : "grid-cols-1";
            const nameClass = isDense
              ? "font-serif text-[1.35rem] text-ink leading-tight"
              : "font-serif text-title text-ink leading-tight";
            return (
              <div className={`mt-5 grid gap-x-8 gap-y-2 ${colsClass}`}>
                {rosterBlocks.map((b) => (
                  <div key={b.label}>
                    <div className="font-sans uppercase tracking-eyebrow text-[0.7rem] font-semibold text-scarlet">
                      {b.label}
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      {b.names.map((n) => (
                        <li key={n} className={nameClass}>
                          {n}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );
          })()}

          {quote && (
            <blockquote className="mt-5 font-serif italic text-ink-mute leading-snug border-l-2 border-scarlet pl-4 text-[1.45rem]">
              <span className="text-scarlet">&ldquo;</span>{quote}<span className="text-scarlet">&rdquo;</span>
            </blockquote>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}

// Quote-centric variant for PSL recognition. Visual hierarchy:
//   1. Name (large)
//   2. Quote (centerpiece, big italic serif)
//   3. Role / title / unit (small)
//   4. Recognition label (small eyebrow above)
function QuoteCentricLayout(props: {
  award: string;
  name: string;
  subtitle?: string;
  affiliation?: string;
  quote?: string;
  photoSrc?: string | null;
  kind: "person" | "team";
}) {
  // award is intentionally unused — individual quote callouts no longer
  // carry a red recognition-label eyebrow above the quote.
  const { name, subtitle, affiliation, quote, photoSrc, kind } = props;
  const hasPhoto = !!photoSrc;
  const roleLine = [subtitle, affiliation].filter(Boolean).join(" · ");
  // Quote font scales by length so longer reflections still fit inside
  // the slide stage without colliding with the logo or being clipped.
  const QUOTE_FONT = quoteCenterpieceFontSize(quote ?? "");

  return (
    <SlideFrame>
      <div className="flex-1 grid grid-cols-12 gap-12 items-stretch animate-fade-up py-2">
        {/* Left rail: portrait or monogram (narrower than team layout so the quote breathes) */}
        <div className="col-span-3 flex items-center justify-center">
          {hasPhoto ? (
            <div className="relative w-full aspect-[4/5] bg-cream-deep overflow-hidden">
              <Image
                src={photoSrc!}
                alt=""
                fill
                priority
                sizes="30vw"
                style={{ objectFit: "cover" }}
              />
            </div>
          ) : (
            <div className="relative w-full aspect-[4/5] bg-cream-deep flex items-center justify-center border-t border-b border-scarlet">
              <div className="font-serif text-[10rem] leading-none text-scarlet/90 select-none">
                {monogram(name, kind)}
              </div>
            </div>
          )}
        </div>

        {/* Right rail: name + centerpiece quote + role */}
        <div className="col-span-9 flex flex-col justify-center min-w-0">
          <h2 className="font-serif font-medium text-ink text-display leading-[1.02]">
            {name}
          </h2>
          {roleLine && (
            <p className="mt-3 font-sans text-body-lg text-ink-mute">{roleLine}</p>
          )}

          <div className="mt-7"><EditorialRule width="5rem" /></div>

          {quote && (
            <blockquote
              className="mt-7 font-serif font-light text-ink leading-[1.2] max-w-[78vw]"
              style={{ fontSize: QUOTE_FONT }}
            >
              <span className="text-scarlet">“</span>
              {quote}
              <span className="text-scarlet">”</span>
            </blockquote>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}

type RosterBlock = { label: string; names: string[] };

function buildRosterBlocks(roster: Roster): RosterBlock[] {
  const blocks: RosterBlock[] = [];
  const leads = uniq(roster.leads ?? []);
  const sponsors = uniq(roster.sponsors ?? []);
  const members = uniq(roster.members ?? []);

  if (leads.length === 1) blocks.push({ label: "Lead", names: leads });
  else if (leads.length > 1) blocks.push({ label: "Leads", names: leads });
  if (sponsors.length) {
    blocks.push({
      label: sponsors.length > 1 ? "Faculty / Staff Sponsors" : "Faculty / Staff Sponsor",
      names: sponsors,
    });
  }
  if (members.length) {
    blocks.push({
      label: members.length > 1 ? "Team Members" : "Team Member",
      names: members,
    });
  }
  return blocks;
}

function uniq(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of arr) {
    const k = v.trim();
    if (!k) continue;
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(k);
  }
  return out;
}

function quoteCenterpieceFontSize(quote: string): string {
  const len = quote.length;
  if (len > 540) return "1.55rem";
  if (len > 420) return "1.75rem";
  if (len > 320) return "2rem";
  if (len > 220) return "2.4rem";
  if (len > 140) return "2.8rem";
  return "clamp(2rem, 3.4vw, 3.6rem)";
}

function monogram(name: string, kind: "person" | "team"): string {
  const parts = name.trim().split(/\s+/);
  if (kind === "person") {
    const first = parts[0]?.[0] ?? "";
    const last = parts[parts.length - 1]?.[0] ?? "";
    return (first + last).toUpperCase();
  }
  const sig = parts.filter((w) => w.length > 2).slice(0, 2);
  return sig.map((w) => w[0]).join("").toUpperCase();
}
