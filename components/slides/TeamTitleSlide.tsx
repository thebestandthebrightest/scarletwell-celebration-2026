import { EditorialRule, Eyebrow, SlideFrame } from "@/components/layout/SlideFrame";

type Props = {
  teamName: string;
  familyLabel: string;
  studentLeaders?: string[];
  facultyStaff?: string[];
  teamMembers?: string[];
  affiliation?: string | null;
};

export function TeamTitleSlide({
  teamName,
  familyLabel,
  studentLeaders = [],
  facultyStaff = [],
  teamMembers = [],
  affiliation,
}: Props) {
  const blocks = [
    { label: "Grant Type", names: [familyLabel] },
    { label: "Student Leaders", names: studentLeaders },
    { label: "Faculty/Staff Partner", names: facultyStaff },
    { label: "Team Members", names: teamMembers },
  ].filter((block) => block.names.length > 0);

  return (
    <SlideFrame background="cream">
      <div className="flex-1 grid grid-cols-12 gap-12 items-center animate-fade-up">
        <div className="col-span-7">
          <Eyebrow>ScarletWell Grants</Eyebrow>
          <h2 className="mt-6 font-serif text-display text-ink font-medium max-w-[92%]">
            {teamName}
          </h2>
          <div className="mt-8">
            <EditorialRule width="5rem" />
          </div>
        </div>
        <div className="col-span-5 border-l border-ink-line pl-10 self-center">
          <div className="space-y-5">
            {blocks.map((block) => (
              <div key={block.label}>
                <div className="font-sans uppercase text-[0.78rem] tracking-eyebrow text-scarlet font-semibold">
                  {block.label}
                </div>
                <p className="mt-1.5 font-serif text-[1.55rem] leading-tight text-ink">
                  {block.names.join(" · ")}
                </p>
              </div>
            ))}
          </div>
          {blocks.length === 0 && (
            <p className="font-serif text-title text-ink leading-tight">
              Team details coming soon
            </p>
          )}
          {affiliation && (
            <p className="mt-6 border-t border-ink-line pt-4 font-sans text-[1rem] text-ink-mute leading-snug">
              {affiliation}
            </p>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}
