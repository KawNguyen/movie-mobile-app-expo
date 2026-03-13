import { ArrowDown, ArrowUp } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

export interface SortOption {
  label: string;
  value: string;
}

const SORT_OPTIONS: SortOption[] = [
  { label: "Mới cập nhật", value: "_id" },
  { label: "Năm phát hành", value: "year" },
  { label: "Sửa đổi gần nhất", value: "modified.time" },
];

interface SortBarProps {
  sortField: string;
  sortType: "asc" | "desc";
  onSortFieldChange: (field: string) => void;
  onSortTypeToggle: () => void;
}

export default function SortBar({
  sortField,
  sortType,
  onSortFieldChange,
  onSortTypeToggle,
}: SortBarProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#1f1f1f",
        backgroundColor: "#000",
        gap: 8,
      }}
    >
      {/* Sort direction toggle */}
      <TouchableOpacity
        onPress={onSortTypeToggle}
        activeOpacity={0.7}
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: "#1a1a1a",
          borderWidth: 1,
          borderColor: "#dc2626",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {sortType === "desc" ? (
          <ArrowDown size={16} color="#dc2626" />
        ) : (
          <ArrowUp size={16} color="#dc2626" />
        )}
      </TouchableOpacity>

      {/* Sort field chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        style={{ flex: 1 }}
      >
        {SORT_OPTIONS.map((option) => {
          const isActive = sortField === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onSortFieldChange(option.value)}
              activeOpacity={0.7}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: isActive ? "#dc2626" : "#1a1a1a",
                borderWidth: 1,
                borderColor: isActive ? "#dc2626" : "#333",
              }}
            >
              <Text
                style={{
                  color: isActive ? "#fff" : "#aaa",
                  fontSize: 13,
                  fontWeight: isActive ? "600" : "400",
                }}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
