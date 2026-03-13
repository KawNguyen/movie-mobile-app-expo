import { routes } from "./routes";

export const LANG_CATEGORY_SLUGS = new Set([
  "phim-vietsub",
  "phim-thuyet-minh",
  "phim-long-tieng",
]);

export const SORT_OPTIONS = [
  { label: "Mới nhất", sort_field: "_id", sort_type: "desc" as const },
  { label: "Cũ nhất", sort_field: "_id", sort_type: "asc" as const },
  { label: "Năm mới", sort_field: "year", sort_type: "desc" as const },
  { label: "Năm cũ", sort_field: "year", sort_type: "asc" as const },
];

export const LANG_OPTIONS = [
  { label: "Tất cả", value: "" },
  { label: "Vietsub", value: "vietsub" },
  { label: "Lồng tiếng", value: "long-tieng" },
  { label: "Thuyết minh", value: "thuyet-minh" },
];

const currentYear = new Date().getFullYear();
const startYear = 1970;

export const YEAR_OPTIONS = [
  { label: "Tất cả", value: "" },
  ...Array.from({ length: currentYear - startYear + 1 }, (_, i) => {
    const year = currentYear - i;
    return {
      label: String(year),
      value: String(year),
    };
  }),
];

const genreRoute = routes.navMain.find((r) => r.title === "Thể loại");
export const GENRE_OPTIONS = [
  { label: "Tất cả", value: "" },
  ...(genreRoute?.items ?? []).map((item) => ({
    label: item.title,
    value: item.url.replace("/the-loai/", ""),
  })),
];

const countryRoute = routes.navMain.find((r) => r.title === "Quốc gia");
export const COUNTRY_OPTIONS = [
  { label: "Tất cả", value: "" },
  ...(countryRoute?.items ?? []).map((item) => ({
    label: item.title,
    value: item.url.replace("/quoc-gia/", ""),
  })),
];
