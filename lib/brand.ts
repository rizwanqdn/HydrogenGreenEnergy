import { company } from "./company";

/** Public brand name shown in the UI. Edit it in lib/company.ts. */
export const BRAND = {
  name: company.name,
  tagline: company.tagline,
} as const;
