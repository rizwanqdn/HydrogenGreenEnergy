import { Sora } from "next/font/google";

/** Display font for headings and the brand name (Latin). Japanese falls back to the system gothic. */
export const display = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});
