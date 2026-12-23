import type { ReactNode } from 'react';
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, font, radius, spacing } from '@/theme';

// Замдаа-гийн суурь компонентууд (дизайны токен дээр).

export function Input(props: TextInputProps) {
  return (
    <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.input, props.style]} />
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'danger';

export function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'danger' && styles.dangerBtn,
        pressed && variant === 'primary' && { backgroundColor: colors.primaryDark },
        (pressed || disabled) && styles.dim,
        style,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'primary' ? styles.textOnPrimary : styles.textOnSecondary,
          variant === 'danger' && { color: colors.error },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type PillTone = 'warning' | 'success' | 'neutral';

export function Pill({ label, tone = 'neutral' }: { label: string; tone?: PillTone }) {
  return (
    <View
      style={[
        styles.pill,
        tone === 'warning' && { backgroundColor: colors.warningBg },
        tone === 'success' && { backgroundColor: colors.primaryLight },
      ]}
    >
      <Text
        style={[
          styles.pillText,
          tone === 'warning' && { color: colors.warningText },
          tone === 'success' && { color: colors.primary },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

/** 0..1 хүртэлх явцын зурвас. */
export function ProgressBar({ value, tone = 'warning' }: { value: number; tone?: PillTone }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={styles.track}>
      <View
        style={[
          styles.bar,
          { width: `${pct}%` },
          tone === 'warning' && { backgroundColor: colors.warningText },
          tone === 'success' && { backgroundColor: colors.primary },
        ]}
      />
    </View>
  );
}

/** Суудал гэх мэт тоог −/+ -ээр өөрчлөх. */
export function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="−"
        style={styles.stepBtn}
        disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))}
      >
        <Text style={[styles.stepText, value <= min && styles.dim]}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="+"
        style={styles.stepBtn}
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
      >
        <Text style={[styles.stepText, value >= max && styles.dim]}>+</Text>
      </Pressable>
    </View>
  );
}

/** Од (1–5). onChange байвал сонгож болно. */
export function Stars({
  value,
  onChange,
  size = 28,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Text
          key={n}
          accessibilityRole={onChange ? 'button' : undefined}
          accessibilityLabel={`${n}`}
          onPress={onChange ? () => onChange(n) : undefined}
          style={{ fontSize: size, color: n <= value ? colors.star : colors.border }}
        >
          ★
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm + 4,
    fontSize: font.large,
    color: colors.text,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
  },
  button: {
    borderRadius: radius.card,
    paddingVertical: spacing.sm + 6,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.white },
  dangerBtn: { borderWidth: 1, borderColor: colors.error, backgroundColor: colors.white },
  dim: { opacity: 0.5 },
  buttonText: { fontSize: font.large, fontWeight: font.medium },
  textOnPrimary: { color: colors.white },
  textOnSecondary: { color: colors.primary },
  title: {
    fontSize: font.title,
    fontWeight: font.medium,
    color: colors.text,
    marginBottom: spacing.md,
  },
  muted: { color: colors.muted, fontSize: font.body, marginBottom: spacing.xs },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md - 4,
    marginBottom: spacing.sm,
  },
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    backgroundColor: colors.surface,
  },
  pillText: { fontSize: font.small, fontWeight: font.medium, color: colors.muted },
  chip: {
    paddingHorizontal: spacing.sm + 6,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  chipText: { color: colors.text, fontSize: font.body },
  chipTextSelected: { color: colors.primary, fontWeight: font.medium },
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    marginVertical: spacing.sm,
  },
  bar: { height: 6, borderRadius: radius.pill },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  stepBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  stepText: { fontSize: 20, color: colors.primary, fontWeight: font.medium },
  stepValue: { minWidth: 28, textAlign: 'center', fontSize: font.large, color: colors.text },
  stars: { flexDirection: 'row', gap: 6, marginVertical: spacing.sm },
});
