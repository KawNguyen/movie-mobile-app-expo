import { axiosInstance } from "@/lib/axios-instance";
import { MovieListFilter, MovieType } from "../types/movie";

export const movieService = {
  getLatestMovies: async (page: number = 1) => {
    const res = await axiosInstance.get(
      `/danh-sach/phim-moi-cap-nhat-v3?page=${page}`,
    );
    return res.data;
  },

  getMoviesByPath: async (
    path: MovieType | string,
    filter: MovieListFilter = {},
  ) => {
    const params: Record<string, string | number> = {};
    if (filter.page) params.page = filter.page;
    if (filter.sort_field) params.sort_field = filter.sort_field;
    if (filter.sort_type) params.sort_type = filter.sort_type;
    if (filter.sort_lang) params.sort_lang = filter.sort_lang;
    if (filter.category) params.category = filter.category;
    if (filter.country) params.country = filter.country;
    if (filter.year) params.year = filter.year;
    if (filter.limit) params.limit = filter.limit;

    if (path === "danh-sach/phim-moi-cap-nhat") {
      const res = await axiosInstance.get(`/danh-sach/phim-moi-cap-nhat-v3`, {
        params,
      });
      const d = res.data;
      return {
        status: true,
        msg: "",
        data: {
          items: d.items ?? [],
          params: {
            pagination: {
              totalItems:
                d.paginate?.total_items ?? d.paginate?.totalItems ?? 0,
              totalItemsPerPage:
                d.paginate?.items_per_page ??
                d.paginate?.totalItemsPerPage ??
                10,
              currentPage:
                d.paginate?.current_page ?? d.paginate?.currentPage ?? 1,
              totalPages: d.paginate?.total_page ?? d.paginate?.totalPages ?? 1,
            },
          },
        },
      };
    }

    const res = await axiosInstance.get(`/v1/api/${path}`, { params });
    return res.data;
  },

  searchMovies: async (
    keyword: string,
    page: number = 1,
    limit: number = 12,
  ) => {
    const res = await axiosInstance.get("/v1/api/tim-kiem", {
      params: { keyword, page, limit },
    });
    return res.data;
  },

  getMovieDetail: async (slug: string) => {
    const res = await axiosInstance.get(`/phim/${slug}`);
    return res.data;
  },
};
