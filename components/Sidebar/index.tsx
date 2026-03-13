import { routes } from "@/constants/routes";
import { useRouter } from "expo-router";
import { ChevronDown, ChevronRight, X } from "lucide-react-native";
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
import { SafeAreaView } from "react-native-safe-area-context";
import QtifulLogo from "../QtifulLogo";

const SIDEBAR_WIDTH = Dimensions.get("window").width * 0.78;

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
}

type NavItem = (typeof routes.navMain)[number];

function NavItemRow({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const router = useRouter();
  const Icon = item.icon;
  const hasChildren = "items" in item && item.items && item.items.length > 0;

  const navigate = (url: string, title: string) => {
    onClose();
    if (url === "/") {
      router.push("/");
      return;
    }
    const path = url.replace(/^\//, "");
    router.push({
      pathname: "/movie-list/[...slug]",
      params: { slug: path.split("/"), title },
    });
  };

  const handlePress = () => {
    if (hasChildren) {
      setExpanded((prev) => !prev);
    } else {
      navigate(item.url, item.title);
    }
  };

  return (
    <View>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePress}
        className="flex-row items-center justify-between px-5 py-3.5"
      >
        <View className="flex-row items-center gap-3">
          <Icon color="#dc2626" size={20} />
          <Text className="text-white text-base font-medium">{item.title}</Text>
        </View>
        {hasChildren &&
          (expanded ? (
            <ChevronDown color="#737373" size={16} />
          ) : (
            <ChevronRight color="#737373" size={16} />
          ))}
      </TouchableOpacity>

      {hasChildren && expanded && (
        <View className="bg-neutral-900 ml-12 border-l border-neutral-700 pl-3 mb-1">
          {"items" in item &&
            item.items?.map((sub) => (
              <TouchableOpacity
                key={sub.url}
                activeOpacity={0.7}
                onPress={() => navigate(sub.url, sub.title)}
                className="py-2.5 px-3"
              >
                <Text className="text-neutral-300 text-sm">{sub.title}</Text>
              </TouchableOpacity>
            ))}
        </View>
      )}
    </View>
  );
}

export default function Sidebar({ visible, onClose }: SidebarProps) {
  const translateX = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 320,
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
        Animated.timing(translateX, {
          toValue: -SIDEBAR_WIDTH,
          duration: 270,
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
  }, [visible, translateX, overlayOpacity]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Overlay */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "rgba(0,0,0,0.7)",
          opacity: overlayOpacity,
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        style={{
          transform: [{ translateX }],
          width: SIDEBAR_WIDTH,
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          backgroundColor: "#171717",
        }}
      >
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
          {/* Sidebar Header */}
          <View className="flex-row items-center justify-between px-5 py-3 border-b border-neutral-800">
            <Text className="text-red-600 text-xl font-bold tracking-wider">
              <QtifulLogo />
            </Text>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              className="p-1"
            >
              <X color="white" size={22} />
            </TouchableOpacity>
          </View>

          {/* Nav Items */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            className="flex-1 py-2"
          >
            {routes.navMain.map((item) => (
              <NavItemRow key={item.title} item={item} onClose={onClose} />
            ))}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
}
