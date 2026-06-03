import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev/build indicator (the black "N" circle
  // in the bottom-left) so it never appears in PDF exports or live
  // walkthroughs. Applies in dev; production builds don't show it anyway.
  devIndicators: false,
};

export default nextConfig;
