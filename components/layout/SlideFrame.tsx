import { LogoCorner } from "./LogoCorner";

type Props = {
  children: React.ReactNode;
  background?: "cream" | "cream-deep" | "ink" | "scarlet";
  hideLogo?: boolean;
  className?: string;
};

const BG: Record<NonNullable<Props["background"]>, string> = {
  cream: "bg-cream",
  "cream-deep": "bg-cream-deep",
  ink: "bg-ink text-cream",
  scarlet: "bg-scarlet text-cream",
};

export function SlideFrame({
  children,
  background = "cream",
  hideLogo = false,
  className = "",
}: Props) {
  return (
    <section
      className={`relative h-full w-full overflow-hidden ${BG[background]} ${className}`}
    >
      {/* Editorial inner padding — generous whitespace that scales down
          gracefully on smaller laptops without breaking the editorial feel. */}
      <div
        className="absolute inset-0 flex flex-col"
        style={{
          paddingLeft: "6%",
          paddingRight: "6%",
          paddingTop: "5%",
          paddingBottom: "5%",
        }}
      >
        {children}
      </div>
      {!hideLogo && <LogoCorner variant={background === "cream" ? "default" : "muted"} />}
    </section>
  );
}

export function Eyebrow({ children, color = "scarlet" }: { children: React.ReactNode; color?: "scarlet" | "ink" | "mute" | "cream" }) {
  const c =
    color === "scarlet"
      ? "text-scarlet"
      : color === "ink"
        ? "text-ink"
        : color === "cream"
          ? "text-cream/80"
          : "text-ink-mute";
  return (
    <div
      className={`font-sans uppercase font-semibold text-eyebrow ${c} tracking-eyebrow`}
    >
      {children}
    </div>
  );
}

export function EditorialRule({ width = "4rem" }: { width?: string }) {
  return <hr className="editorial-rule" style={{ width }} />;
}
