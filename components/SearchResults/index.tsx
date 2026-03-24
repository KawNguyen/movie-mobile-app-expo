import { Movie } from "@/types/movie";
import { Trash2 } from "lucide-react-native";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MovieCard from "../MovieCard";

interface SearchResultsProps {
  isLoading: boolean;
  results: Movie[];
  searchHistory: string[];
  onSelectMovie: (slug: string) => void;
  onSelectHistory: (keyword: string) => void;
  onClearHistory: () => void;
  keyword: string;
  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;
  onLoadMore?: () => void;
}
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 52) / 2;

export default function SearchResults({
  isLoading,
  results,
  searchHistory,
  onSelectMovie,
  onSelectHistory,
  onClearHistory,
  keyword,
  isFetchingNextPage = false,
  hasNextPage = false,
  onLoadMore,
}: SearchResultsProps) {
  // Nếu không có keyword, hiển thị lịch sử
  if (!keyword && searchHistory.length > 0) {
    return (
      <View className="flex-1 px-4 py-6">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-white text-lg font-semibold">
            Lịch sử tìm kiếm
          </Text>
          <TouchableOpacity onPress={onClearHistory} activeOpacity={0.6}>
            <Trash2 size={20} color="#737373" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ gap: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {searchHistory.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => onSelectHistory(item)}
              activeOpacity={0.7}
              className="px-4 py-3 bg-neutral-800 rounded-lg border border-neutral-700"
            >
              <Text className="text-white text-base">{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  // Không có kết quả
  if (results.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-neutral-400 text-center text-base">
          {keyword
            ? `Không tìm thấy phim "${keyword}"`
            : "Nhập từ khóa để tìm kiếm"}
        </Text>
      </View>
    );
  }

  // Hiển thị kết quả
  return (
    <View className="flex-1 px-2">
      <FlatList
        data={results}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          gap: 8,
        }}
        columnWrapperStyle={{ gap: 20 }}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage && onLoadMore) {
            onLoadMore();
          }
        }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="items-center justify-center py-6">
              <ActivityIndicator size="large" color="#dc2626" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-neutral-500 text-sm">Không có phim nào</Text>
          </View>
        }
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            customWidth={GRID_CARD_WIDTH}
            onPress={() => onSelectMovie(item.slug)}
          />
        )}
      />
    </View>
  );
}
