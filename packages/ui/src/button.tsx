import { Pressable, Text, StyleSheet } from "react-native";

interface ButtonProps {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  onPress?: () => void;
  style?: any;
  children: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
  },
  primary: {
    backgroundColor: "#F2720C",
  },
  secondary: {
    backgroundColor: "#8F9F5F",
  },
  outline: {
    borderWidth: 2,
    borderColor: "#F2720C",
  },
  ghost: {},
  sm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  md: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lg: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    textAlign: "center",
    fontWeight: "500",
  },
  textPrimary: {
    color: "#FFFFFF",
  },
  textOutline: {
    color: "#F2720C",
  },
});

export const Button = ({
  style,
  variant = "primary",
  size = "md",
  onPress,
  children,
  disabled = false,
  loading = false,
}: ButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        styles[variant],
        styles[size],
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          variant === "outline" || variant === "ghost"
            ? styles.textOutline
            : styles.textPrimary,
        ]}
      >
        {loading ? "Loading..." : children}
      </Text>
    </Pressable>
  );
};
