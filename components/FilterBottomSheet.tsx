import {
  COUNTRY_OPTIONS,
  GENRE_OPTIONS,
  LANG_OPTIONS,
  SORT_OPTIONS,
  YEAR_OPTIONS,
} from "@/constants/filter-options";
import { MovieListFilter } from "@/types/movie";
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface FilterState {
  sort_field: string;
  sort_type: "asc" | "desc";
  sort_lang: string;
  category: string;
  country: string;
  year: string;
}

interface FilterBottomSheetProps {
  visible: boolean;
  initialFilter: FilterState;
  onClose: () => void;
  onApply: (filter: MovieListFilter) => void;
}

const DEFAULT_FILTER: FilterState = {
  sort_field: "_id",
  sort_type: "desc",
  sort_lang: "",
  category: "",
  country: "",
  year: "",
};

function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      style={{
        color: "#aaa",
        fontSize: 11,
        fontWeight: "600",
        letterSpacing: 1,
        textTransform: "uppercase",
        marginBottom: 10,
        marginTop: 4,
      }}
    >
      {children}
    </Text>
  );
}

function ChipRow<
  T extends {
    label: string;
    value?: string;
    sort_field?: string;
    sort_type?: "asc" | "desc";
  },
>({
  options,
  activeValue,
  onSelect,
}: {
  options: T[];
  activeValue: string;
  onSelect: (item: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingBottom: 2 }}
    >
      {options.map((item, idx) => {
        const val = item.value ?? `${item.sort_field}_${item.sort_type}`;
        const isActive = activeValue === val;
        return (
          <TouchableOpacity
            key={idx}
            onPress={() => onSelect(item)}
            activeOpacity={0.7}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: isActive ? "#dc2626" : "#1e1e1e",
              borderWidth: 1,
              borderColor: isActive ? "#dc2626" : "#333",
            }}
          >
            <Text
              style={{
                color: isActive ? "#fff" : "#bbb",
                fontSize: 13,
                fontWeight: isActive ? "600" : "400",
              }}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export default function FilterBottomSheet({
  visible,
  initialFilter,
  onClose,
  onApply,
}: FilterBottomSheetProps) {
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);
  const [draft, setDraft] = useState<FilterState>(initialFilter);

  useEffect(() => {
    if (visible) {
      setDraft(initialFilter);
      setMounted(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 350,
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
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 280,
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
  }, [visible]);

  const sortKey = `${draft.sort_field}_${draft.sort_type}`;

  const activeCount = [
    sortKey !== "_id_desc",
    !!draft.sort_lang,
    !!draft.category,
    !!draft.country,
    !!draft.year,
  ].filter(Boolean).length;

  const handleReset = () => setDraft(DEFAULT_FILTER);

  const handleApply = () => {
    onApply({
      sort_field: draft.sort_field,
      sort_type: draft.sort_type,
      sort_lang: draft.sort_lang || undefined,
      category: draft.category || undefined,
      country: draft.country || undefined,
      year: draft.year || undefined,
    } as MovieListFilter);
    onClose();
  };

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "rgba(0,0,0,0.65)",
          opacity: overlayOpacity,
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#111",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          maxHeight: SCREEN_HEIGHT * 0.82,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Handle + header */}
        <View style={{ alignItems: "center", paddingTop: 12 }}>
          <View
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: "#444",
            }}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: "#222",
          }}
        >
          <Text
            style={{ color: "#fff", fontSize: 16, fontWeight: "700", flex: 1 }}
          >
            Bộ lọc
          </Text>
          <TouchableOpacity onPress={handleReset} activeOpacity={0.7}>
            <Text style={{ color: "#dc2626", fontSize: 13, fontWeight: "500" }}>
              Đặt lại
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.7}
            style={{ marginLeft: 14 }}
          >
            <X size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Filter sections */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Sort */}
          <View>
            <SectionTitle>Sắp xếp</SectionTitle>
            <ChipRow
              options={SORT_OPTIONS}
              activeValue={sortKey}
              onSelect={(item) =>
                setDraft((d) => ({
                  ...d,
                  sort_field: item.sort_field,
                  sort_type: item.sort_type,
                }))
              }
            />
          </View>

          {/* Language */}
          <View>
            <SectionTitle>Ngôn ngữ</SectionTitle>
            <ChipRow
              options={LANG_OPTIONS}
              activeValue={draft.sort_lang}
              onSelect={(item) =>
                setDraft((d) => ({ ...d, sort_lang: item.value ?? "" }))
              }
            />
          </View>

          {/* Genre */}
          <View>
            <SectionTitle>Thể loại</SectionTitle>
            <ChipRow
              options={GENRE_OPTIONS}
              activeValue={draft.category}
              onSelect={(item) =>
                setDraft((d) => ({ ...d, category: item.value ?? "" }))
              }
            />
          </View>

          {/* Country */}
          <View>
            <SectionTitle>Quốc gia</SectionTitle>
            <ChipRow
              options={COUNTRY_OPTIONS}
              activeValue={draft.country}
              onSelect={(item) =>
                setDraft((d) => ({ ...d, country: item.value ?? "" }))
              }
            />
          </View>

          {/* Year */}
          <View>
            <SectionTitle>Năm phát hành</SectionTitle>
            <ChipRow
              options={YEAR_OPTIONS}
              activeValue={draft.year}
              onSelect={(item) =>
                setDraft((d) => ({ ...d, year: item.value ?? "" }))
              }
            />
          </View>

          {/* bottom spacing */}
          <View style={{ height: 8 }} />
        </ScrollView>

        {/* Apply button */}
        <View
          style={{
            padding: 16,
            paddingBottom: 32,
            borderTopWidth: 1,
            borderTopColor: "#222",
          }}
        >
          <TouchableOpacity
            onPress={handleApply}
            activeOpacity={0.85}
            style={{
              backgroundColor: "#dc2626",
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 15, fontWeight: "700" }}>
              {activeCount > 0 ? `Áp dụng (${activeCount})` : "Áp dụng"}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

export { DEFAULT_FILTER };
export type { FilterState };
