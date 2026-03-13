import { movieService } from "@/services/movie.service";
import { MovieDetail, ServerData } from "@/types/movie";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { ArrowLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const VIDEO_HEIGHT = Math.round(SCREEN_WIDTH * (9 / 16));

function VideoPlayer({ uri }: { uri: string }) {
  const player = useVideoPlayer({ uri }, (p) => {
    p.play();
  });

  return (
    <VideoView
      player={player}
      style={{ width: SCREEN_WIDTH, height: VIDEO_HEIGHT }}
      allowsFullscreen
      allowsPictureInPicture
      contentFit="contain"
      nativeControls
    />
  );
}

export default function WatchScreen() {
  const { slug, ep, server } = useLocalSearchParams<{
    slug: string;
    ep?: string;
    server?: string;
  }>();
  const router = useRouter();

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeServerIdx, setActiveServerIdx] = useState(Number(server ?? 0));
  const [activeEpSlug, setActiveEpSlug] = useState<string | null>(ep ?? null);
  const [activeEpisode, setActiveEpisode] = useState<ServerData | null>(null);

  useEffect(() => {
    if (slug) fetchDetail(slug);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const fetchDetail = async (movieSlug: string) => {
    try {
      setLoading(true);
      const data = await movieService.getMovieDetail(movieSlug);
      const movieData: MovieDetail = {
        ...data.movie,
        episodes: data.episodes ?? [],
      };
      setMovie(movieData);

      if (movieData.episodes?.length > 0) {
        const srvIdx = Number(server ?? 0);
        const serverData = movieData.episodes[srvIdx]?.server_data ?? [];
        const epData = ep
          ? (serverData.find((e) => e.slug === ep) ?? serverData[0])
          : serverData[0];
        if (epData) {
          setActiveEpisode(epData);
          setActiveEpSlug(epData.slug);
        }
      }
    } catch (e) {
      console.error("WatchScreen fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const selectEpisode = (episode: ServerData) => {
    setActiveEpisode(episode);
    setActiveEpSlug(episode.slug);
  };

  const selectServer = (idx: number) => {
    setActiveServerIdx(idx);
    const serverData = movie?.episodes[idx]?.server_data ?? [];
    const epData =
      serverData.find((e) => e.slug === activeEpSlug) ?? serverData[0];
    if (epData) {
      setActiveEpisode(epData);
      setActiveEpSlug(epData.slug);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  const currentServerData =
    movie?.episodes?.[activeServerIdx]?.server_data ?? [];
  const hasMultipleServers = (movie?.episodes?.length ?? 0) > 1;
  const isSingleEpisode =
    currentServerData.length === 1 && currentServerData[0]?.name === "Full";

  const videoUri = activeEpisode?.link_m3u8;

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable onPress={() => router.back()}>
          <ArrowLeft color="white" size={22} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-white font-semibold text-sm" numberOfLines={1}>
            {movie?.name}
          </Text>
          {activeEpisode && !isSingleEpisode && (
            <Text className="text-neutral-400 text-xs">
              {activeEpisode.name}
            </Text>
          )}
        </View>
      </View>

      {/* Video Player */}
      <View
        style={{
          width: SCREEN_WIDTH,
          height: VIDEO_HEIGHT,
          backgroundColor: "#000",
        }}
      >
        {videoUri ? (
          <VideoPlayer key={activeEpisode?.slug} uri={videoUri} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-neutral-400 text-sm">
              Không có nguồn phát
            </Text>
          </View>
        )}
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Divider */}
        <View className="h-px bg-neutral-800" />

        {/* Server selector */}
        {hasMultipleServers && (
          <View className="px-4 pt-4 pb-3 gap-2">
            <Text className="text-white font-semibold text-sm">Server</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {movie!.episodes.map((srv, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => selectServer(idx)}
                  className={`px-4 py-2 rounded ${
                    activeServerIdx === idx ? "bg-red-600" : "bg-neutral-800"
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      activeServerIdx === idx
                        ? "text-white"
                        : "text-neutral-300"
                    }`}
                  >
                    {srv.server_name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Episode list */}
        {!isSingleEpisode && currentServerData.length > 0 && (
          <View className="px-4 pt-4 pb-8 gap-2">
            <Text className="text-white font-semibold text-sm">
              Danh sách tập
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {currentServerData.map((episode, idx) => {
                const isActive = activeEpSlug === episode.slug;
                return (
                  <Pressable
                    key={idx}
                    onPress={() => selectEpisode(episode)}
                    className={`w-11 h-11 rounded items-center justify-center ${
                      isActive ? "bg-red-600" : "bg-neutral-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        isActive ? "text-white" : "text-neutral-300"
                      }`}
                    >
                      {idx + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {isSingleEpisode && <View className="h-8" />}
      </ScrollView>
    </SafeAreaView>
  );
}
