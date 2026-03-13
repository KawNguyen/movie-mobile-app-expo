import MovieCard from "@/components/MovieCard";
import type { Movie } from "@/types/movie";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

interface MovieSectionProps {
  title: string;
  movies: Movie[];
  onSeeMore?: () => void;
  isSeeMore?: boolean;
  onMoviePress?: (movie: Movie) => void;
}

export default function MovieSection({
  title,
  movies,
  onSeeMore,
  isSeeMore = true,
  onMoviePress,
}: MovieSectionProps) {
  return (
    <View className="mt-6">
      <View className="flex-row items-center justify-between px-4 mb-3">
        <View className="flex-row items-center">
          <View className="w-1 h-5 bg-red-600 rounded-full mr-2" />
          <Text className="text-white text-lg font-bold">{title}</Text>
        </View>
        {onSeeMore && isSeeMore && (
          <TouchableOpacity onPress={onSeeMore} activeOpacity={0.7}>
            <Text className="text-red-500 text-sm">Xem thêm</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={movies}
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            onPress={onMoviePress ? () => onMoviePress(item) : undefined}
          />
        )}
        keyExtractor={(item) => item._id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
      />
    </View>
  );
}
