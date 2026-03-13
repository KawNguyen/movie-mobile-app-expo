import { getImageUrl } from "@/lib/utils";
import { movieService } from "@/services/movie.service";
import { MovieDetail } from "@/types/movie";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Play, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function MovieDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Movie detail route params - slug:", slug);
    if (slug) {
      fetchMovieDetail(slug);
    }
  }, [slug]);

  const goToWatch = (episodeSlug?: string, serverIdx: number = 0) => {
    const firstEp = movie?.episodes?.[serverIdx]?.server_data?.[0];
    const targetSlug = episodeSlug ?? firstEp?.slug;
    router.push({
      pathname: "/watch/[slug]",
      params: {
        slug: movie!.slug,
        ...(targetSlug ? { ep: targetSlug } : {}),
        server: String(serverIdx),
      },
    });
  };

  const fetchMovieDetail = async (movieSlug: string) => {
    try {
      setLoading(true);
      const data = await movieService.getMovieDetail(movieSlug);
      setMovie({ ...data.movie, episodes: data.episodes ?? [] });
    } catch (error) {
      console.error("Failed to fetch movie detail:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  if (!movie) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-row items-center px-4 py-3">
          <Pressable onPress={() => router.back()}>
            <ArrowLeft color="white" size={24} />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center">
          <Text className="text-white text-lg">Không tìm thấy phim</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      {/* Fixed header — nằm ngoài ScrollView, luôn hiển thị */}
      <View className="absolute top-0 left-0 right-0 z-20 flex-row items-center justify-between px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          className="bg-black/60 p-2 rounded-full"
        >
          <ArrowLeft color="white" size={22} />
        </Pressable>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Poster Hero Section */}
        <View className="relative">
          <Image
            source={{ uri: getImageUrl(movie.thumb_url) }}
            style={{
              width: SCREEN_WIDTH,
              height: SCREEN_WIDTH * 0.625,
            }}
            resizeMode="cover"
          />

          {/* Dark overlay at bottom */}
          <View className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent" />

          {/* Play button centered on poster */}
          <Pressable
            onPress={() => goToWatch()}
            className="absolute bottom-6 right-6 bg-red-600 w-14 h-14 rounded-full items-center justify-center"
          >
            <Play color="white" size={28} fill="white" />
          </Pressable>
        </View>

        {/* Movie Info Section */}
        <View className="px-4 py-6 gap-4">
          {/* Title & Year */}
          <View className="gap-2">
            <Text className="text-white text-2xl font-bold leading-8">
              {movie.name}
            </Text>
            {movie.origin_name && (
              <Text className="text-neutral-400 text-sm">
                {movie.origin_name}
              </Text>
            )}
          </View>

          {/* Meta info: Year, Quality, Status, Lang */}
          <View className="flex-row flex-wrap gap-2">
            {movie.year && (
              <View className="bg-neutral-800 px-3 py-1.5 rounded">
                <Text className="text-neutral-300 text-xs font-medium">
                  {movie.year}
                </Text>
              </View>
            )}
            {movie.quality && (
              <View className="bg-red-600 px-3 py-1.5 rounded">
                <Text className="text-white text-xs font-bold">
                  {movie.quality}
                </Text>
              </View>
            )}
            {movie.status && (
              <View className="bg-neutral-800 px-3 py-1.5 rounded">
                <Text className="text-neutral-300 text-xs font-medium">
                  {movie.status}
                </Text>
              </View>
            )}
            {movie.lang && (
              <View className="bg-neutral-800 px-3 py-1.5 rounded">
                <Text className="text-red-500 text-xs font-semibold">
                  {movie.lang}
                </Text>
              </View>
            )}
          </View>

          {/* Action buttons */}
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => goToWatch()}
              className="flex-1 bg-red-600 py-3 rounded-lg items-center justify-center flex-row gap-2"
            >
              <Play color="white" size={18} fill="white" />
              <Text className="text-white font-semibold">Xem phim</Text>
            </Pressable>
            <Pressable className="bg-neutral-800 px-4 py-3 rounded-lg items-center justify-center">
              <Plus color="white" size={22} />
            </Pressable>
          </View>

          {/* Description */}
          {movie.content && (
            <View className="gap-2">
              <Text className="text-white font-semibold text-sm">Nội dung</Text>
              <Text className="text-neutral-400 text-sm leading-5">
                {movie.content}
              </Text>
            </View>
          )}

          {/* Cast & Director */}
          {(movie.actor?.length > 0 || movie.director?.length > 0) && (
            <View className="gap-3">
              {movie.director?.length > 0 && (
                <View className="gap-2">
                  <Text className="text-white font-semibold text-sm">
                    Đạo diễn
                  </Text>
                  <Text className="text-neutral-400 text-sm">
                    {movie.director.join(", ")}
                  </Text>
                </View>
              )}
              {movie.actor?.length > 0 && (
                <View className="gap-2">
                  <Text className="text-white font-semibold text-sm">
                    Diễn viên
                  </Text>
                  <Text className="text-neutral-400 text-sm">
                    {movie.actor.join(", ")}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Categories & Countries */}
          {(movie.category?.length > 0 || movie.country?.length > 0) && (
            <View className="gap-3">
              {movie.category?.length > 0 && (
                <View className="gap-2">
                  <Text className="text-white font-semibold text-sm">
                    Thể loại
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {movie.category.map((cat) => (
                      <View
                        key={cat.id}
                        className="bg-neutral-800 px-3 py-1.5 rounded"
                      >
                        <Text className="text-neutral-300 text-xs">
                          {cat.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              {movie.country?.length > 0 && (
                <View className="gap-2">
                  <Text className="text-white font-semibold text-sm">
                    Quốc gia
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {movie.country.map((c) => (
                      <View
                        key={c.id}
                        className="bg-neutral-800 px-3 py-1.5 rounded"
                      >
                        <Text className="text-neutral-300 text-xs">
                          {c.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Episodes */}
          {movie.episodes && movie.episodes.length > 0 && (
            <View className="gap-3 pt-2">
              <Text className="text-white font-semibold text-sm">Tập phim</Text>
              {movie.episodes.map((episode, idx) => (
                <View key={idx} className="gap-2">
                  <Text className="text-neutral-400 text-xs font-medium">
                    {episode.server_name}
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {episode.server_data.map((ep, epIdx) => (
                      <Pressable
                        key={epIdx}
                        onPress={() => goToWatch(ep.slug, idx)}
                        className="w-11 h-11 bg-neutral-800 rounded items-center justify-center"
                      >
                        <Text className="text-white text-xs font-medium">
                          {epIdx + 1}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
