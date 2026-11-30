/**
 * Single place to edit company details used across the site.
 * Replace every placeholder in [square brackets] with real information.
 */
export const company = {
  name: "ENOHY",
  tagline: { en: "Energy of Hydrogen", ja: "水素のエネルギー" },
  legalName: "[Legal company name, e.g. ENOHY Co., Ltd.]",
  legalNameJa: "[正式社名 例：株式会社〇〇]",
  email: "asmat.mohamado@enohy.com",
  established: "2025",
  hq: {
    label: "Japan Headquarters",
    labelJa: "日本本社",
    city: "Tokyo, Japan",
    cityJa: "東京",
    address: "[Street address]",
    phone: "[Phone]",
  },
} as const;
