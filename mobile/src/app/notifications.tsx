import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientGlow } from '@/components/common/ambient-glow';
import { GlassCard } from '@/components/common/glass-card';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import {
  clearNotifications,
  deleteNotification,
  markNotificationRead,
  useNotifications,
} from '@/store/notifications-store';
import { colors, radius, spacing, themed, typography } from '@/theme';

const GROUPS = ['Today', 'Yesterday', 'Earlier'] as const;

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const items = useNotifications();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const visible = unreadOnly ? items.filter((n) => !n.read) : items;

  return (
    <View style={styles.screen}>
      <AmbientGlow
        color={colors.lavenderPulse}
        size={326}
        opacity={0.15}
        style={{ top: insets.top + HEADER_HEIGHT, left: -68 }}
      />
      <AmbientGlow color={colors.primary} size={408} opacity={0.1} style={{ top: '40%', right: -84 }} />
      <StackHeader title="Notifications" />
      <ScrollView
        stickyHeaderIndices={[0]}
        contentContainerStyle={{
          paddingTop: insets.top + HEADER_HEIGHT,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.segmentWrap}>
          <GlassCard style={styles.segment}>
            {[
              { label: 'All Updates', value: false },
              { label: 'Unread', value: true },
            ].map((opt) => {
              const active = unreadOnly === opt.value;
              return (
                <Pressable
                  key={opt.label}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => setUnreadOnly(opt.value)}
                  style={[styles.segmentButton, active && styles.segmentActive]}>
                  <Text style={[styles.segmentText, active && { color: colors.primary }]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </GlassCard>
        </View>

        <View style={styles.list}>
          {GROUPS.map((group) => {
            const groupItems = visible.filter((n) => n.group === group);
            if (groupItems.length === 0) return null;
            return (
              <View key={group} style={styles.group}>
                <Text style={styles.groupTitle}>{group}</Text>
                <View style={styles.groupItems}>
                  {groupItems.map((n) => (
                    <Pressable
                      key={n.id}
                      accessibilityHint="Long press to delete"
                      onPress={() => markNotificationRead(n.id)}
                      onLongPress={() => deleteNotification(n.id)}>
                      {({ pressed }) => (
                        <GlassCard
                          style={[
                            styles.item,
                            n.read && { shadowOpacity: 0, elevation: 0 },
                            pressed && { transform: [{ scale: 0.98 }] },
                          ]}>
                          {!n.read && (
                            <LinearGradient
                              colors={[colors.lavenderPulse, colors.primary]}
                              style={styles.unreadBar}
                            />
                          )}
                          <View style={[styles.icon, { backgroundColor: n.iconBg }]}>
                            <MaterialIcons name={n.icon} size={20} color={n.iconColor} />
                          </View>
                          <View style={[styles.body, n.read && { opacity: 0.8 }]}>
                            <View style={styles.meta}>
                              <Text
                                style={[
                                  styles.category,
                                  { color: n.read ? colors.onSurfaceVariant : colors.primary },
                                ]}>
                                {n.category}
                              </Text>
                              <Text
                                style={[
                                  styles.time,
                                  { color: n.read ? colors.onSurfaceVariant : colors.primary },
                                ]}>
                                {n.time}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.message,
                                { color: n.read ? colors.onSurface : colors.accentText },
                              ]}>
                              {n.message}
                            </Text>
                          </View>
                        </GlassCard>
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}

          <View style={styles.end}>
            <View style={styles.endDot} />
            <Text style={styles.endText}>
              {visible.length === 0 ? 'All caught up' : 'Long press an update to delete it'}
            </Text>
            {items.length > 0 && (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={clearNotifications}>
                <Text style={[styles.endText, { color: colors.primary }]}>Clear all</Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  segmentWrap: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.stackLg,
    paddingBottom: spacing.gutterMd,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.full,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.selectedFill,
  },
  segmentText: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  list: {
    paddingHorizontal: spacing.marginMobile,
    marginTop: spacing.gutterMd,
    gap: spacing.stackLg,
  },
  group: {
    gap: spacing.gutterMd,
  },
  groupTitle: {
    ...typography.headlineLgMobile,
    color: colors.secondary,
    paddingLeft: 6,
  },
  groupItems: {
    gap: 10,
  },
  item: {
    borderRadius: radius.xl,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    gap: 14,
    overflow: 'hidden',
  },
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  category: {
    ...typography.labelSm,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  time: {
    ...typography.labelSm,
  },
  message: {
    ...typography.bodyMd,
    lineHeight: 16,
  },
  end: {
    alignItems: 'center',
    paddingVertical: spacing.stackLg,
    gap: 6,
    opacity: 0.6,
  },
  endDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: colors.outlineVariant,
  },
  endText: {
    ...typography.labelSm,
    color: colors.outlineVariant,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
}));
