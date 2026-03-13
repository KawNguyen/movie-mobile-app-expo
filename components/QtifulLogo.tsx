import React from "react";
import { Svg, Text, Path } from "react-native-svg";

export default function QtifulLogo() {
  return (
    <Svg viewBox="0 0 120 64" fill="none" className="h-10 w-auto">
      <Text
        x="8"
        y="44"
        fontSize="40"
        fontWeight="800"
        letterSpacing="1"
        fill="Red"
      >
        Q
      </Text>
      <Text
        x="42"
        y="44"
        fontSize="36"
        fontWeight="700"
        letterSpacing="0.5"
        fill="white"
      >
        tiful
      </Text>
      <Path
        d="M8 48 C18 58, 48 60, 90 48"
        stroke="Red"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity={0.5}
      />
      {/* <Text
        x="8"
        y="24"
        fontSize="12"
        letterSpacing="3"
        fontWeight="600"
        fill="#94a3b8"
      >
        CINEMA. EVERYWHERE.
      </Text> */}
    </Svg>
  );
}
