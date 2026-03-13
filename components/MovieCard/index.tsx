import { getImageUrl } from "@/lib/utils";
import { Movie } from "@/types/movie";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Pressable, Text, View } from "react-native";

const CARD_WIDTH = 140;

interface MovieCardProps {
  movie: Movie;
  onPress?: () => void;
  size?: "normal" | "large";
  customWidth?: number;
}

export default function MovieCard({
  movie,
  onPress,
  size = "normal",
  customWidth,
}: MovieCardProps) {
  const router = useRouter();
  const width = customWidth ?? (size === "large" ? 160 : CARD_WIDTH);
  const height = width * 1.5;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      console.log("Navigating to movie detail:", movie.slug);
      router.push({
        pathname: "/(root)/movie-detail/[slug]",
        params: { slug: movie.slug },
      });
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      className="active:opacity-80"
      style={{ width }}
    >
      <View className="rounded-lg overflow-hidden bg-[#141414]">
        {/* Poster Image */}
        <View className="relative">
          <Image
            source={{ uri: getImageUrl(movie.poster_url) }}
            style={{ width, height }}
            resizeMode="cover"
          />

          {/* Quality badge */}
          {movie.quality ? (
            <View className="absolute top-1.5 right-1.5 bg-[#dc2626] px-1.5 py-0.5 rounded">
              <Text className="text-white text-[9px] font-black tracking-[0.5px]">
                {movie.quality}
              </Text>
            </View>
          ) : null}

          {/* Episode badge */}
          {movie.episode_current ? (
            <View className="absolute top-1.5 left-1.5 bg-black/75 px-1.5 py-0.5 rounded">
              <Text className="text-[#f87171] text-[9px] font-bold">
                {movie.episode_current}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Movie info — fixed height so all cards align regardless of title length */}
        <View className="h-[68px] px-2 pt-2 pb-2 justify-between">
          <Text
            className="text-white font-bold text-[12px] leading-4"
            numberOfLines={2}
          >
            {movie.name}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-[#8f8f8f] text-[11px]">
              {movie.year || ""}
            </Text>
            {movie.lang ? (
              <Text className="text-[#dc2626] text-[10px] font-semibold">
                {movie.lang.includes("Vietsub") ? "VS" : movie.lang.slice(0, 4)}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
