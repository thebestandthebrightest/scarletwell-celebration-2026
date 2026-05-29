import Image from "next/image";

type Props = {
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  variant?: "default" | "muted";
};

// The shipped logo is the full Rutgers + ScarletWell horizontal lockup
// (~3.6:1 aspect). We render it small and quiet in a corner so it never
// competes with the slide content.
export function LogoCorner({
  position = "bottom-right",
  variant = "default",
}: Props) {
  const pos: Record<NonNullable<Props["position"]>, string> = {
    "bottom-right": "bottom-7 right-9",
    "bottom-left": "bottom-7 left-9",
    "top-right": "top-7 right-9",
    "top-left": "top-7 left-9",
  };
  return (
    <div
      className={`absolute ${pos[position]} z-30 ${variant === "muted" ? "opacity-75" : "opacity-95"}`}
      aria-hidden
    >
      <Image
        src="/logos/scarletwell-logo.png"
        alt=""
        width={252}
        height={70}
        priority
        style={{ width: "252px", height: "auto" }}
      />
    </div>
  );
}
