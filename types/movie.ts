// Types for KKPhim API

export interface Movie {
  _id: string;
  name: string;
  slug: string;
  origin_name: string;
  poster_url: string;
  thumb_url: string;
  year: number;
  type: string;
  status: string;
  sub_docquyen: boolean;
  chieurap: boolean;
  time: string;
  episode_current: string;
  quality: string;
  lang: string;
  category: Category[];
  country: Country[];
}

export interface MovieDetail extends Movie {
  content: string;
  trailer_url: string;
  episode_total: string;
  notify: string;
  showtimes: string;
  actor: string[];
  director: string[];
  episodes: Episode[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Country {
  id: string;
  name: string;
  slug: string;
}

export interface Episode {
  server_name: string;
  server_data: ServerData[];
}

export interface ServerData {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

export interface ApiResponse<T> {
  status: boolean;
  msg: string;
  data: T;
}

export interface MoviesListResponse {
  seoOnPage: {
    titleHead: string;
    descriptionHead: string;
  };
  breadCrumb: BreadCrumb[];
  titlePage: string;
  items: Movie[];
  params: {
    pagination: {
      totalItems: number;
      totalItemsPerPage: number;
      currentPage: number;
      totalPages: number;
    };
  };
}

export interface BreadCrumb {
  name: string;
  slug?: string;
  position: number;
  isCurrent?: boolean;
}

export interface MovieListFilter {
  page?: number;
  sort_field?: string;
  sort_type?: "asc" | "desc";
  sort_lang?: string;
  category?: string;
  country?: string;
  year?: string | number;
  limit?: number;
}

export const typeList = [
  "danh-sach/phim-le",
  "danh-sach/phim-bo",
  "danh-sach/hoat-hinh",
  "danh-sach/tv-shows",
  "danh-sach/phim-vietsub",
  "danh-sach/phim-thuyet-minh",
  "danh-sach/phim-long-tieng",
  "danh-sach/phim-moi-cap-nhat",
] as const;

export type MovieType = (typeof typeList)[number];
