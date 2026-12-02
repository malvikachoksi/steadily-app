import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, shadow, spacing, themed, typography } from '@/theme';

const BAR_HEIGHT = 72;
const BAR_GAP = 10;

// Space screens must leave below their content for the floating bar
export const TAB_BAR_HEIGHT = BAR_HEIGHT + BAR_GAP;

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const icons: Record<string, { idle: IconName; active: IconName }> = {
  index: { idle: 'home-outline', active: 'home' },
  journal: { idle: 'book-open-page-variant-outline', active: 'book-open-page-variant' },
  expenses: { idle: 'wallet-outline', active: 'wallet' },
  groups: { idle: 'account-group-outline', active: 'account-group' },
  profile: { idle: 'account-outline', active: 'account' },
};

// Groups is parked until its backend ships; the screen stays routable but unlisted
const hiddenTabs = new Set(['groups']);

export function GlassTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const current = state.routes[state.index].name;

  return (
    <View style={[styles.bar, { bottom: insets.bottom + BAR_GAP }]}>
      {state.routes.filter((route) => !hiddenTabs.has(route.name)).map((route) => {
        const focused = route.name === current;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (route.name !== current && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={onPress}
            hitSlop={6}>
            {focused ? (
              <View style={styles.pill}>
                <MaterialCommunityIcons name={icons[route.name].active} size={20} color={colors.onPrimary} />
                <Text style={styles.label}>{label}</Text>
              </View>
            ) : (
              <View style={styles.idle}>
                <MaterialCommunityIcons name={icons[route.name].idle} size={22} color={colors.primaryContainer} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  bar: {
    position: 'absolute',
    left: spacing.gutterMd,
    right: spacing.gutterMd,
    height: BAR_HEIGHT,
    borderRadius: 28,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceContainerLowest,
    ...shadow.md,
  },
  pill: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
  },
  idle: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onPrimary,
  },
}));
