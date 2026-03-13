import MovieCard from "@/components/MovieCard";
import type { Movie } from "@/types/movie";
import { Dimensions, FlatList, Text, View } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 52) / 2;

interface MovieGridProps {
  movies: Movie[];
  onMoviePress?: (movie: Movie) => void;
  onEndReached?: () => void;
  ListFooterComponent?: React.ReactElement | null;
  size?: "normal" | "large";
}

export default function MovieGrid({
  movies,
  onMoviePress,
  onEndReached,
  ListFooterComponent,
}: MovieGridProps) {
  return (
    <FlatList
      data={movies}
      keyExtractor={(item) => item._id}
      numColumns={2}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
      }}
      columnWrapperStyle={{ gap: 20 }}
      showsVerticalScrollIndicator={false}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.4}
      ListFooterComponent={ListFooterComponent}
      ListEmptyComponent={
        <View className="flex-1 items-center justify-center py-20">
          <Text className="text-neutral-500 text-sm">Không có phim nào</Text>
        </View>
      }
      renderItem={({ item }) => (
        <MovieCard
          movie={item}
          customWidth={GRID_CARD_WIDTH}
          onPress={onMoviePress ? () => onMoviePress(item) : undefined}
        />
      )}
    />
  );
}
