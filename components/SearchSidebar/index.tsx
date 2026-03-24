import { movieService } from "@/services/movie.service";
import { Movie } from "@/types/movie";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SearchBox from "../SearchBox";
import SearchResults from "../SearchResults";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SIDEBAR_WIDTH = SCREEN_WIDTH;

interface SearchSidebarProps {
  visible: boolean;
  onClose: () => void;
  onSelectMovie: (slug: string) => void;
}

const MAX_HISTORY = 10;

export default function SearchSidebar({
  visible,
  onClose,
  onSelectMovie,
}: SearchSidebarProps) {
  const translateX = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: SIDEBAR_WIDTH,
          duration: 270,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 250,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => setMounted(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Infinite query for search
  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["search-movies", keyword],
      queryFn: ({ pageParam = 1 }) =>
        movieService.searchMovies(keyword, pageParam, 12),
      getNextPageParam: (lastPage) => {
        const pagination =
          lastPage?.data?.params?.pagination ?? lastPage?.pagination;
        if (!pagination) return undefined;
        const { currentPage, totalPages } = pagination;
        return currentPage < totalPages ? currentPage + 1 : undefined;
      },
      initialPageParam: 1,
      enabled: !!keyword,
    });

  const searchResults: Movie[] = (data?.pages ?? []).flatMap(
    (page) => page?.data?.items ?? page?.items ?? [],
  );

  const handleSearch = (searchKeyword: string) => {
    if (!searchKeyword.trim()) {
      setKeyword("");
      return;
    }

    setKeyword(searchKeyword);

    const newHistory = [
      searchKeyword,
      ...searchHistory.filter((h) => h !== searchKeyword),
    ].slice(0, MAX_HISTORY);

    setSearchHistory(newHistory);
  };

  const handleSelectMovie = (slug: string) => {
    onSelectMovie(slug);
    onClose();
  };

  const handleSelectHistory = (historyKeyword: string) => {
    handleSearch(historyKeyword);
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
  };

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      animationType="none"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Overlay */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          opacity: overlayOpacity,
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>

      {/* Sidebar */}
      <Animated.View
        style={{
          transform: [{ translateX }],
          width: SIDEBAR_WIDTH,
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          backgroundColor: "#171717",
        }}
      >
        <SafeAreaView className="flex-1" edges={["top", "right"]}>
          {/* Header with Title */}
          <View className="px-4 py-4 flex-row items-center gap-3 border-b border-neutral-800">
            <TouchableOpacity onPress={onClose} activeOpacity={0.6}>
              <ChevronLeft size={24} color="#dc2626" />
            </TouchableOpacity>
            <Text className="text-white text-lg font-semibold">Tìm kiếm</Text>
          </View>

          {/* SearchBox */}
          <View className="px-4 py-3">
            <SearchBox
              placeholder="Tìm kiếm phim..."
              onSearch={handleSearch}
              isLoading={isLoading}
            />
          </View>

          {/* Results/History - with infinite scroll */}
          <SearchResults
            isLoading={isLoading}
            results={searchResults}
            searchHistory={searchHistory}
            onSelectMovie={handleSelectMovie}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
            keyword={keyword}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
            onLoadMore={() => hasNextPage && fetchNextPage()}
          />
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
}
