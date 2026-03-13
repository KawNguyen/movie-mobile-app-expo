import { getImageUrl } from "@/lib/utils";
import { useRouter } from "expo-router";
import { Play, Plus } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import { Movie } from "../../types/movie";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_HEIGHT = Math.round(SCREEN_WIDTH * 0.62);
const SLIDE_DURATION = 10000;

interface HeroSectionProps {
  movies: Movie[];
  onPlay?: (movie: Movie) => void;
  onAddToList?: (movie: Movie) => void;
  onInfo?: (movie: Movie) => void;
}

export default function HeroBanner({
  movies,
  onPlay,
  onAddToList,
}: HeroSectionProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<Movie>>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const progressAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const isUserScrolling = useRef(false);

  const startProgress = () => {
    progressAnim.setValue(0);
    if (progressAnimRef.current) progressAnimRef.current.stop();
    progressAnimRef.current = Animated.timing(progressAnim, {
      toValue: 1,
      duration: SLIDE_DURATION,
      useNativeDriver: false,
    });
    progressAnimRef.current.start();
  };

  const startTimer = (length: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    startProgress();
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, SLIDE_DURATION);
  };

  useEffect(() => {
    if (movies.length > 1) startTimer(movies.length);
    else startProgress();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressAnimRef.current) progressAnimRef.current.stop();
    };
  }, [movies.length]);

  useEffect(() => {
    if (!isUserScrolling.current) {
      startProgress();
    }
  }, [activeIndex]);

  // onViewableItemsChanged: cập nhật activeIndex real-time theo ảnh đang hiện
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 });
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const idx = viewableItems[0].index ?? 0;
      setActiveIndex(idx);
    }
  });

  // Tap trên progress bar để nhảy slide
  const goToIndex = (index: number) => {
    isUserScrolling.current = false;
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
    startTimer(movies.length);
  };

  const movie = movies[activeIndex] ?? movies[0];
  if (!movie) return null;

  return (
    <View className="bg-black">
      {/* Image area */}
      <Pressable
        onPress={() => {
          router.push({
            pathname: "/(root)/movie-detail/[slug]",
            params: { slug: movie.slug },
          });
        }}
        style={{ width: SCREEN_WIDTH, height: IMAGE_HEIGHT }}
      >
        <FlatList
          ref={flatListRef}
          data={movies}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item._id}
          onViewableItemsChanged={onViewableItemsChanged.current}
          viewabilityConfig={viewabilityConfig.current}
          onScrollBeginDrag={() => {
            isUserScrolling.current = true;
            if (timerRef.current) clearInterval(timerRef.current);
            if (progressAnimRef.current) progressAnimRef.current.stop();
            progressAnim.setValue(0);
          }}
          onMomentumScrollEnd={() => {
            isUserScrolling.current = false;
            startTimer(movies.length);
          }}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          renderItem={({ item }) => (
            <Image
              source={{ uri: getImageUrl(item.thumb_url || item.poster_url) }}
              style={{ width: SCREEN_WIDTH, height: IMAGE_HEIGHT }}
              resizeMode="cover"
            />
          )}
        />

        <View className="absolute bottom-0 left-0 right-0 h-full w-full bg-gradient-to-t from-black to-transparent pointer-events-none" />

        {/* Title + buttons overlay */}
        <View className="absolute bottom-0 left-0 right-0 px-4">
          <Text
            className="text-white font-extrabold text-xl leading-[26px] mb-2.5"
            numberOfLines={2}
          >
            {movie.name}
          </Text>

          <View className="flex-row gap-2.5">
            <Pressable
              onPress={() => {
                if (onPlay) {
                  onPlay(movie);
                } else {
                  router.push({
                    pathname: "/(root)/movie-detail/[slug]",
                    params: { slug: movie.slug },
                  });
                }
              }}
              className="flex-1 flex-row items-center justify-center bg-[#dc2626] py-[11px] rounded-lg gap-2 active:opacity-80"
            >
              <Play size={16} color="white" fill="white" />
              <Text className="text-white font-bold text-sm">Xem Ngay</Text>
            </Pressable>

            <Pressable
              onPress={() => onAddToList?.(movie)}
              className="w-12 items-center justify-center bg-black/45 py-[11px] rounded-lg border border-white/30 active:opacity-75"
            >
              <Plus size={18} color="white" />
            </Pressable>
          </View>

          <View className="flex-row gap-2 mt-1">
            {movies.map((_, index) => (
              <Pressable
                key={index}
                onPress={() => goToIndex(index)}
                style={{ flex: 1, paddingVertical: 6 }}
                hitSlop={{ top: 8, bottom: 8 }}
              >
                <View className="h-[3px] bg-white/30 rounded overflow-hidden">
                  {index < activeIndex ? (
                    <View className="flex-1 bg-white rounded" />
                  ) : index === activeIndex ? (
                    <Animated.View
                      style={{
                        height: 3,
                        borderRadius: 2,
                        backgroundColor: "white",
                        width: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ["0%", "100%"],
                        }),
                      }}
                    />
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </Pressable>
    </View>
  );
}
