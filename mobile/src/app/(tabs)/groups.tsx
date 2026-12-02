import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fab } from '@/components/common/fab';
import { Chip, ChipRow, EmptyState } from '@/components/common/form';
import { AppHeader, HEADER_HEIGHT } from '@/components/layout/app-header';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import {
  ME,
  acceptInvite,
  contactName,
  myMembership,
  openDirectChat,
  rejectInvite,
  useAllMessages,
  useContacts,
  useGroups,
} from '@/store/groups-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography } from '@/theme';
import type { ChatGroup, Message } from '@/types/group';
import { formatRelativeDay, formatTime, isSameDay } from '@/utils/date';

function lastMessageLabel(message: Message | undefined) {
  if (!message) return 'No messages yet';
  if (message.deleted) return 'Message deleted';
  return message.image && !message.text ? 'Photo' : message.text;
}

function timeLabel(iso: string) {
  const date = new Date(iso);
  return isSameDay(date, new Date()) ? formatTime(date) : formatRelativeDay(date).split(',')[0];
}

function Avatar({ group }: { group: ChatGroup }) {
  if (group.image) return <Image source={{ uri: group.image }} style={styles.avatar} contentFit="cover" />;
  return (
    <View style={styles.avatar}>
      <MaterialIcons name={group.direct ? 'person' : 'groups'} size={24} color={colors.primary} />
    </View>
  );
}

export default function GroupsScreen() {
  const insets = useSafeAreaInsets();
  const groups = useGroups();
  const contacts = useContacts();
  const messages = useAllMessages();
  const [picking, setPicking] = useState(false);
  const bottomInset = insets.bottom + TAB_BAR_HEIGHT;

  const mine = groups.filter((g) => myMembership(g));
  const invites = mine.filter((g) => myMembership(g)?.status === 'invited');
  const active = mine
    .filter((g) => myMembership(g)?.status === 'joined')
    .map((g) => {
      const list = messages.filter((m) => m.groupId === g.id);
      return {
        group: g,
        last: list[list.length - 1],
        unread: list.filter((m) => !m.readBy.includes(ME)).length,
      };
    })
    .sort((a, b) => (b.last?.sentAt ?? '').localeCompare(a.last?.sentAt ?? ''));

  const startChat = (contactId: string) => {
    setPicking(false);
    router.push(`/groups/${openDirectChat(contactId)}`);
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Groups" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + HEADER_HEIGHT + 20, paddingBottom: bottomInset + 96 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Text style={styles.display}>My Groups</Text>
          <View style={styles.privatePill}>
            <MaterialIcons name="lock" size={12} color={colors.primary} />
            <Text style={styles.privateText}>Private</Text>
          </View>
        </View>
        <Text style={styles.body}>
          Only invited members can see a group. Your journal, moods, expenses and routine are never shared here.
        </Text>

        <ChipRow>
          <Chip label="New group" icon="group-add" onPress={() => router.push('/groups/edit')} />
          <Chip label="New chat" icon="chat" active={picking} onPress={() => setPicking((v) => !v)} />
        </ChipRow>

        {picking && (
          <View style={styles.card}>
            {contacts
              .filter((c) => !c.blocked)
              .map((c) => (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Chat with ${c.name}`}
                  onPress={() => startChat(c.id)}
                  style={styles.contact}>
                  <MaterialIcons name="person-outline" size={20} color={colors.primary} />
                  <Text style={styles.name}>{c.name}</Text>
                  <Text style={styles.meta}>@{c.username}</Text>
                </Pressable>
              ))}
          </View>
        )}

        {invites.map((g) => (
          <View key={g.id} style={[styles.card, styles.invite]}>
            <Avatar group={g} />
            <View style={styles.flex}>
              <Text style={styles.name}>{g.name}</Text>
              <Text style={styles.meta} numberOfLines={2}>
                {contactName(g.members.find((m) => m.role === 'admin')?.contactId ?? '')} invited you
              </Text>
              <View style={styles.inviteActions}>
                <Chip label="Join" icon="check" active onPress={() => acceptInvite(g.id)} />
                <Chip label="Decline" onPress={() => rejectInvite(g.id)} />
              </View>
            </View>
          </View>
        ))}

        {active.length === 0 && invites.length === 0 && (
          <EmptyState
            icon="groups"
            title="No groups yet"
            text="Create a private group for your family or close friends."
            onPress={() => router.push('/groups/edit')}
          />
        )}

        {active.map(({ group, last, unread }) => (
          <Pressable
            key={group.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${group.name}`}
            onPress={() => router.push(`/groups/${group.id}`)}
            style={[styles.card, styles.row]}>
            <Avatar group={group} />
            <View style={styles.flex}>
              <Text style={styles.name} numberOfLines={1}>
                {group.name}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {group.direct ? '' : `${group.members.length} members · `}
                {lastMessageLabel(last)}
              </Text>
            </View>
            <View style={styles.side}>
              {last && <Text style={styles.meta}>{timeLabel(last.sentAt)}</Text>}
              <View style={styles.badges}>
                {group.muted && <MaterialIcons name="notifications-off" size={14} color={colors.outline} />}
                {unread > 0 && (
                  <View style={styles.unread}>
                    <Text style={styles.unreadText}>{unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <Fab bottom={bottomInset + 16} icon="group-add" label="Create group" onPress={() => router.push('/groups/edit')} />
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.marginMobile,
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  display: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
  },
  privatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.primaryFixed,
  },
  privateText: {
    ...typography.labelSm,
    color: colors.primary,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadow.sm,
  },
  contact: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  invite: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
    flexShrink: 1,
  },
  meta: {
    ...typography.bodyMd,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  side: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 18,
  },
  unread: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    ...typography.labelSm,
    color: colors.onPrimary,
  },
}));
