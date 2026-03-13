// API Configuration for KKPhim
export const API_ENDPOINTS = {
  // Danh sách phim
  NEW_MOVIES: "/danh-sach/phim-moi-cap-nhat",
  SERIES_MOVIES: "/danh-sach/phim-bo",
  SINGLE_MOVIES: "/danh-sach/phim-le",

  // Chi tiết phim
  MOVIE_DETAIL: (slug: string) => `/phim/${slug}`,

  // Tìm kiếm
  SEARCH: "/tim-kiem",

  // Thể loại
  CATEGORIES: "/the-loai",
  COUNTRIES: "/quoc-gia",
};
