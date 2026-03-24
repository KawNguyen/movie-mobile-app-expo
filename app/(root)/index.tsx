import HeroBanner from "@/components/HeroBanner";
import MovieSection from "@/components/MovieSection";
import QtifulLogo from "@/components/QtifulLogo";
import SearchSidebar from "@/components/SearchSidebar";
import Sidebar from "@/components/Sidebar";
import { movieService } from "@/services/movie.service";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Menu, Search } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [searchSidebarVisible, setSearchSidebarVisible] = useState(false);
  const router = useRouter();

  const { data: newMoviesData, isLoading } = useQuery({
    queryKey: ["movies", "new"],
    queryFn: () => movieService.getLatestMovies(),
  });

  const { data: seriesData } = useQuery({
    queryKey: ["movies", "series"],
    queryFn: () => movieService.getMoviesByPath("danh-sach/phim-bo"),
  });

  const { data: singleData } = useQuery({
    queryKey: ["movies", "single"],
    queryFn: () => movieService.getMoviesByPath("danh-sach/phim-le"),
  });

  const { data: animatedData } = useQuery({
    queryKey: ["movies", "animated"],
    queryFn: () => movieService.getMoviesByPath("danh-sach/hoat-hinh"),
  });

  const goToList = (path: string, title: string) => {
    router.push({
      pathname: "/movie-list/[...slug]",
      params: { slug: path.split("/"), title },
    });
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <Sidebar
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
      />

      <SearchSidebar
        visible={searchSidebarVisible}
        onClose={() => setSearchSidebarVisible(false)}
        onSelectMovie={(slug) => {
          router.push({
            pathname: "/movie-detail/[slug]",
            params: { slug },
          });
        }}
      />

      {/* Fixed Header */}
      <SafeAreaView className="bg-black z-50" edges={["top"]}>
        <View className="bg-black flex-row items-center justify-between px-4 py-3">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setSidebarVisible(true)}
            >
              <Menu color="white" size={24} />
            </TouchableOpacity>
            <QtifulLogo />
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setSearchSidebarVisible(true)}
          >
            <Search color="white" size={22} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        {newMoviesData?.items && newMoviesData.items.length > 0 && (
          <HeroBanner movies={newMoviesData.items.slice(0, 7)} />
        )}

        {/* Phim mới cập nhật */}
        {newMoviesData?.items && (
          <MovieSection
            title="Phim mới cập nhật"
            movies={newMoviesData.items}
            isSeeMore={false}
            onSeeMore={() => {}}
          />
        )}

        {/* Phim bộ */}
        {seriesData?.data?.items && (
          <MovieSection
            title="Phim bộ"
            movies={seriesData.data.items}
            onSeeMore={() => goToList("danh-sach/phim-bo", "Phim bộ")}
          />
        )}

        {/* Phim lẻ */}
        {singleData?.data?.items && (
          <MovieSection
            title="Phim lẻ"
            movies={singleData.data.items}
            onSeeMore={() => goToList("danh-sach/phim-le", "Phim lẻ")}
          />
        )}

        {/* Phim hoạt hình */}
        {animatedData?.data?.items && (
          <MovieSection
            title="Phim hoạt hình"
            movies={animatedData.data.items}
            onSeeMore={() => goToList("danh-sach/hoat-hinh", "Phim hoạt hình")}
          />
        )}

        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
