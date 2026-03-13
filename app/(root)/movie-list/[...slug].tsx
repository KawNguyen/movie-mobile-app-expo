import FilterBottomSheet, {
  DEFAULT_FILTER,
  FilterState,
} from "@/components/FilterBottomSheet";
import MovieGrid from "@/components/MovieGrid";
import { movieService } from "@/services/movie.service";
import type { Movie, MovieListFilter } from "@/types/movie";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MovieListScreen() {
  const { slug, title } = useLocalSearchParams<{
    slug: string | string[];
    title?: string;
  }>();
  const router = useRouter();

  const path = Array.isArray(slug) ? slug.join("/") : (slug ?? "");

  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);

  const activeFilterCount = [
    `${filter.sort_field}_${filter.sort_type}` !== "_id_desc",
    !!filter.sort_lang,
    !!filter.category,
    !!filter.country,
    !!filter.year,
  ].filter(Boolean).length;

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["movie-list", path, filter],
      queryFn: ({ pageParam = 1 }) =>
        movieService.getMoviesByPath(path, {
          page: pageParam,
          sort_field: filter.sort_field,
          sort_type: filter.sort_type,
          sort_lang: filter.sort_lang || undefined,
          category: filter.category || undefined,
          country: filter.country || undefined,
          year: filter.year || undefined,
        } as MovieListFilter),
      getNextPageParam: (lastPage) => {
        const pagination =
          lastPage?.data?.params?.pagination ?? lastPage?.pagination;
        if (!pagination) return undefined;
        const { currentPage, totalPages } = pagination;
        return currentPage < totalPages ? currentPage + 1 : undefined;
      },
      initialPageParam: 1,
    });

  const movies: Movie[] = (data?.pages ?? []).flatMap(
    (page) => page?.data?.items ?? page?.items ?? [],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }} edges={["top"]}>
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: "#262626",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.7}
          style={{ marginRight: 12, padding: 4 }}
        >
          <ArrowLeft color="white" size={22} />
        </TouchableOpacity>
        <Text
          style={{ color: "white", fontSize: 18, fontWeight: "700", flex: 1 }}
          numberOfLines={1}
        >
          {title ?? "Danh sách phim"}
        </Text>

        {/* Filter button */}
        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          activeOpacity={0.7}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 20,
            backgroundColor: activeFilterCount > 0 ? "#dc2626" : "#1a1a1a",
            borderWidth: 1,
            borderColor: activeFilterCount > 0 ? "#dc2626" : "#333",
          }}
        >
          <SlidersHorizontal size={14} color="#fff" />
          <Text style={{ color: "#fff", fontSize: 13, fontWeight: "500" }}>
            {activeFilterCount > 0 ? `Lọc (${activeFilterCount})` : "Lọc"}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color="#dc2626" />
        </View>
      ) : (
        <MovieGrid
          movies={movies}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator color="#dc2626" />
              </View>
            ) : null
          }
        />
      )}

      <FilterBottomSheet
        visible={filterVisible}
        initialFilter={filter}
        onClose={() => setFilterVisible(false)}
        onApply={(newFilter) =>
          setFilter({
            sort_field: newFilter.sort_field ?? DEFAULT_FILTER.sort_field,
            sort_type: newFilter.sort_type ?? DEFAULT_FILTER.sort_type,
            sort_lang: newFilter.sort_lang ?? "",
            category: newFilter.category ?? "",
            country: newFilter.country ?? "",
            year: String(newFilter.year ?? ""),
          })
        }
      />
    </SafeAreaView>
  );
}
