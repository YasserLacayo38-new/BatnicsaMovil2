import React, { useEffect, useRef } from "react";
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from "react-native";
import errorIcon from "../../assets/error.png";
import checkIcon from "../../assets/check.png";
import cautionIcon from "../../assets/caution.png";
import warningIcon from "../../assets/warning.png";
import closeIcon from "../../assets/close.png";
const COLORS = {
  success: {
    icon: "#22C55E",
    border: "#86EFAC",
    background: "#F0FDF4",
  },

  info: {
    icon: "#3B82F6",
    border: "#93C5FD",
    background: "#EFF6FF",
  },

  warning: {
    icon: "#F59E0B",
    border: "#FCD34D",
    background: "#FFFBEB",
  },

  error: {
    icon: "#EF4444",
    border: "#FCA5A5",
    background: "#FEF2F2",
  },
};

const ICONS = {
  success: checkIcon,
  info: cautionIcon,
  warning: warningIcon,
  error: errorIcon,
};

export default function MessageBanner({
  type = "info",
  message,
  onClose,
  floating = false,
}) {
  const color = COLORS[type];
  const translateY = useRef(new Animated.Value(floating ? -80 : 0)).current;
  const opacity = useRef(new Animated.Value(floating ? 0 : 1)).current;

  useEffect(() => {
    if (!floating) return;
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [floating, translateY, opacity]);

  const handleClose = () => {
    if (floating) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => onClose?.());
      return;
    }
    onClose?.();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        floating && styles.floating,
        {
          backgroundColor: color.background,
          borderColor: color.border,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Image source={ICONS[type]} />
      <Text style={styles.message}>{message}</Text>

      <TouchableOpacity onPress={handleClose} hitSlop={20}>
        <Image source={closeIcon} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",

    alignItems: "center",

    borderWidth: 1,

    borderRadius: 12,

    paddingHorizontal: 16,

    paddingVertical: 14,

    marginVertical: 8,
  },

  floating: {
    position: "absolute",
    top: 40,
    left: 16,
    right: 16,
    zIndex: 1000,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  message: {
    flex: 1,

    marginHorizontal: 14,

    fontSize: 15,

    color: "#1F2937",

    lineHeight: 22,
  },
});
