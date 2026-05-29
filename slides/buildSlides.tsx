import { AnnouncementSlide } from "@/components/slides/AnnouncementSlide";
import { FinalQrSlide } from "@/components/slides/FinalQrSlide";
import { FlyerFeatureSlide } from "@/components/slides/FlyerFeatureSlide";
import { ImageCollageSlide } from "@/components/slides/ImageCollageSlide";
import { ManifestoSlide } from "@/components/slides/ManifestoSlide";
import { PSLPlaceholderSlide } from "@/components/slides/PSLPlaceholderSlide";
import { QuoteSlide } from "@/components/slides/QuoteSlide";
import { RecognitionSlide } from "@/components/slides/RecognitionSlide";
import { TeamTitleSlide } from "@/components/slides/TeamTitleSlide";
import { TitleSlide } from "@/components/slides/TitleSlide";
import type { AppData } from "@/lib/data";
import type { GrantProject, PslParticipant, SlideshowMediaAsset } from "@/lib/types";

type Slide = { id: string; node: React.ReactNode; durationSeconds?: number };

export function buildSlides(data: AppData): Slide[] {
  const { psl, grants, config, assets, manual } = data;
  const meta = config.eventMeta;
  const slides: Slide[] = [];

  slides.push({
    id: "opening-title",
    durationSeconds: 9,
    node: (
      <TitleSlide
        eyebrow={meta.academicYear}
        title="A Year of Community Wellness and Peer Support"
        meta={`${meta.eventDate} · ${meta.venue}`}
        variant="primary"
      />
    ),
  });

  slides.push({
    id: "opening-welcome",
    durationSeconds: 9,
    node: (
      <ManifestoSlide
        eyebrow="June 9"
        title="Today is a celebration of people who made wellness visible."
        body="Across peer support, grants, workshops, gardens, creative practice, movement, and gathering, ScarletWell grew through the care of this community."
      />
    ),
  });

  // ---------- PSL section ----------
  slides.push({
    id: "psl-title",
    durationSeconds: 9,
    node: <PSLPlaceholderSlide cohortName={psl.summary.cohortName} />,
  });

  if (assets.psl.length > 0) {
    slides.push({
      id: "psl-visuals",
      durationSeconds: 8,
      node: (
        <ImageCollageSlide
          eyebrow="Peer Support Leaders"
          images={assets.psl.slice(0, 3)}
        />
      ),
    });
  }

  // Community quote pages — every voice that submitted through the registry.
  slides.push({
    id: "psl-community-quotes-intro",
    durationSeconds: 8,
    node: (
      <ManifestoSlide
        eyebrow="In Their Own Words"
        title="Voices from the cohort."
        body="Reflections submitted by Peer Support Leaders on the year of training, listening, and connection."
      />
    ),
  });

  for (const quote of psl.quotes) {
    slides.push({
      id: `psl-quote-${slugify(quote.attribution)}`,
      durationSeconds: 11,
      node: (
        <QuoteSlide
          eyebrow="Peer Support Leaders"
          quote={quote.quote}
          attribution={quote.attribution}
        />
      ),
    });
  }

  // Individual PSL recognition cards.
  slides.push({
    id: "psl-recognition-intro",
    durationSeconds: 8,
    node: (
      <ManifestoSlide
        eyebrow="Recognition"
        title="Honoring every Peer Support Leader."
        body="Each Leader brought presence, listening, and care to colleagues across Rutgers."
      />
    ),
  });

  const recognitionLabels = manual.recognitionLabels.psl;
  for (const participant of psl.participants) {
    slides.push(buildPslRecognitionSlide(participant, recognitionLabels[participant.id] ?? null));
  }

  // ---------- Grants section ----------
  slides.push({
    id: "grants-section",
    durationSeconds: 9,
    node: (
      <ManifestoSlide
        eyebrow="ScarletWell Grants"
        title="Funded programs turned care into shared experience."
        body="Connection Grants and Wellness at Work projects created warm, practical ways to gather, move, make, reflect, and belong."
      />
    ),
  });

  for (const project of grants.projects) {
    slides.push(
      ...buildGrantTeamSlides(
        project,
        assets.grants[project.id] ?? [],
        manual.grantRecipientQuotes[project.id] ?? null
      )
    );
  }

  slides.push({
    id: "next-psl-training",
    durationSeconds: 10,
    node: <AnnouncementSlide flyer={assets.announcement} />,
  });

  slides.push({
    id: "final-qr",
    durationSeconds: 14,
    node: <FinalQrSlide />,
  });

  const hidden = new Set(config.hiddenSlideIds ?? []);
  let filtered = slides.filter((s) => !hidden.has(s.id));
  if (config.slideOrderOverride && config.slideOrderOverride.length > 0) {
    const byId = new Map(filtered.map((s) => [s.id, s]));
    filtered = config.slideOrderOverride
      .map((id) => byId.get(id))
      .filter((s): s is Slide => !!s);
  }
  return filtered;
}

function buildPslRecognitionSlide(participant: PslParticipant, label: string | null): Slide {
  const award = label ?? "Peer Support Leader";
  const hasQuote = !!participant.quote && participant.quote.trim().length > 0;
  return {
    id: `psl-recognition-${participant.id}`,
    durationSeconds: hasQuote ? 12 : 8,
    node: (
      <RecognitionSlide
        award={award}
        name={participant.fullName}
        subtitle={participant.jobTitle || undefined}
        org={participant.department || undefined}
        kind="person"
        quote={hasQuote ? participant.quote! : undefined}
        quoteAsCenterpiece={hasQuote}
      />
    ),
  };
}

function buildGrantTeamSlides(
  project: GrantProject,
  media: SlideshowMediaAsset[],
  recipientQuote: { quote: string; attribution: string } | null
): Slide[] {
  const slides: Slide[] = [];
  const isConnectionGrant = project.family === "CG";

  slides.push({
    id: `grant-title-${project.id}`,
    durationSeconds: 8,
    node: (
      <TeamTitleSlide
        teamName={project.displayName}
        familyLabel={project.familyLabel}
        studentLeaders={isConnectionGrant ? project.leads : []}
        facultyStaff={isConnectionGrant ? project.sponsors : project.leads}
        teamMembers={project.members}
        affiliation={project.leadAffiliation}
      />
    ),
  });

  if (recipientQuote) {
    slides.push({
      id: `grant-recipient-quote-${project.id}`,
      durationSeconds: 10,
      node: (
        <QuoteSlide
          eyebrow={project.displayName}
          quote={recipientQuote.quote}
          attribution={recipientQuote.attribution}
        />
      ),
    });
  }

  const flyer = media.find((asset) => asset.kind === "flyer") ?? null;
  const photos = media.filter((asset) => asset.kind === "photo");
  if (flyer) {
    slides.push({
      id: `grant-visual-${project.id}`,
      durationSeconds: 8,
      node: (
        <FlyerFeatureSlide
          eyebrow={project.displayName}
          flyer={flyer}
          photos={photos}
        />
      ),
    });
  } else if (photos.length > 0) {
    slides.push({
      id: `grant-visual-${project.id}`,
      durationSeconds: 8,
      node: (
        <ImageCollageSlide
          eyebrow={project.displayName}
          images={photos}
        />
      ),
    });
  }

  return slides;
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
