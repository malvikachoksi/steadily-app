import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pickImage } from '@/components/common/form';
import { HEADER_HEIGHT } from '@/components/layout/app-header';
import { StackHeader } from '@/components/layout/stack-header';
import {
  ME,
  contactName,
  deleteMessage,
  markRead,
  myMembership,
  sendMessage,
  toggleReaction,
  useAllMessages,
  useContacts,
  useGroup,
} from '@/store/groups-store';
import { colors, fontFamily, radius, shadow, spacing, themed, typography } from '@/theme';
import type { Message } from '@/types/group';
import { formatRelativeDay, formatTime } from '@/utils/date';

const REACTIONS = ['👍', '❤️', '😂', '🔥', '🙏'];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = useGroup(id);
  const all = useAllMessages();
  const contacts = useContacts();
  const messages = all.filter((m) => m.groupId === id);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [active, setActive] = useState<Message | null>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    markRead(id);
  }, [id, messages.length]);

  const membership = group && myMembership(group);
  if (!group || membership?.status !== 'joined') {
    return (
      <View style={styles.screen}>
        <StackHeader title="Chat" />
        <Text style={[styles.notice, { marginTop: insets.top + HEADER_HEIGHT + 32 }]}>
          You are not a member of this group.
        </Text>
      </View>
    );
  }

  const send = (image?: string) => {
    const body = text.trim();
    if (!body && !image) return;
    sendMessage(group.id, { text: body, image, replyTo: replyTo?.id });
    setText('');
    setReplyTo(null);
  };

  const attach = async () => {
    const uri = await pickImage();
    if (uri) send(uri);
  };

  const blocked =
    group.direct &&
    contacts.some((c) => c.blocked && group.members.some((m) => m.contactId === c.id));
  const pendingCount = group.members.filter((m) => m.status === 'invited').length;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <StackHeader
        title={group.name}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Group info"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/groups/info', params: { id: group.id } })}>
            <MaterialIcons name="info-outline" size={24} color={colors.primary} />
          </Pressable>
        }
      />
      <ScrollView
        ref={scroller}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.messages, { paddingTop: insets.top + HEADER_HEIGHT + 12 }]}>
        {pendingCount > 0 && (
          <Text style={styles.notice}>
            Waiting for {pendingCount} invited {pendingCount === 1 ? 'member' : 'members'} to join.
          </Text>
        )}
        {messages.length === 0 && <Text style={styles.notice}>No messages yet. Say hello!</Text>}
        {messages.map((m) => {
          const mine = m.senderId === ME;
          const replied = m.replyTo ? messages.find((x) => x.id === m.replyTo) : undefined;
          const reactions = Object.entries(m.reactions);
          const seen = mine && m.readBy.length > 1;
          return (
            <View key={m.id} style={[styles.messageRow, mine && styles.messageRowMine]}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Opens message actions"
                disabled={m.deleted}
                onLongPress={() => setActive(m)}
                style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
                {!mine && !group.direct && <Text style={styles.sender}>{contactName(m.senderId)}</Text>}
                {replied && (
                  <View style={styles.quote}>
                    <Text style={[styles.quoteName, mine && styles.onPrimary]}>{contactName(replied.senderId)}</Text>
                    <Text style={[styles.quoteText, mine && styles.onPrimary]} numberOfLines={1}>
                      {replied.deleted ? 'Message deleted' : replied.text || 'Photo'}
                    </Text>
                  </View>
                )}
                {m.deleted ? (
                  <Text style={[styles.deleted, mine && styles.onPrimary]}>This message was deleted</Text>
                ) : (
                  <>
                    {m.image && <Image source={{ uri: m.image }} style={styles.image} contentFit="cover" />}
                    {!!m.text && <Text style={[styles.text, mine && styles.onPrimary]}>{m.text}</Text>}
                  </>
                )}
                <Text style={[styles.time, mine && styles.onPrimary]}>
                  {formatRelativeDay(new Date(m.sentAt)).startsWith('Today') ? '' : `${formatRelativeDay(new Date(m.sentAt)).split(',')[0]}, `}
                  {formatTime(new Date(m.sentAt))}
                  {seen ? ' · Seen' : ''}
                </Text>
              </Pressable>
              {reactions.length > 0 && (
                <View style={styles.reactions}>
                  {reactions.map(([emoji, who]) => (
                    <Pressable
                      key={emoji}
                      accessibilityRole="button"
                      accessibilityLabel={`React ${emoji}`}
                      onPress={() => toggleReaction(m.id, emoji)}
                      style={[styles.reaction, who.includes(ME) && styles.reactionMine]}>
                      <Text style={styles.reactionText}>
                        {emoji} {who.length}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {replyTo && (
        <View style={styles.replyBar}>
          <View style={styles.flex}>
            <Text style={styles.sender}>Replying to {contactName(replyTo.senderId)}</Text>
            <Text style={styles.quoteText} numberOfLines={1}>
              {replyTo.text || 'Photo'}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel reply" hitSlop={8} onPress={() => setReplyTo(null)}>
            <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        </View>
      )}

      {blocked ? (
        <Text style={[styles.notice, { paddingTop: 12, paddingBottom: insets.bottom + spacing.safeArea }]}>
          You blocked this contact. Unblock them from chat info to send messages.
        </Text>
      ) : (
        <View style={[styles.composer, { paddingBottom: insets.bottom + spacing.safeArea }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Attach photo" hitSlop={6} onPress={attach} style={styles.iconButton}>
            <MaterialIcons name="image" size={22} color={colors.primary} />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor={colors.outline}
            multiline
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!text.trim()}
            onPress={() => send()}
            style={[styles.sendButton, !text.trim() && { opacity: 0.4 }]}>
            <MaterialIcons name="send" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
      )}

      <Modal visible={!!active} transparent animationType="fade" onRequestClose={() => setActive(null)}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close actions" style={styles.backdrop} onPress={() => setActive(null)}>
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.reactionPicker}>
              {REACTIONS.map((emoji) => (
                <Pressable
                  key={emoji}
                  accessibilityRole="button"
                  accessibilityLabel={`React ${emoji}`}
                  onPress={() => {
                    if (active) toggleReaction(active.id, emoji);
                    setActive(null);
                  }}
                  style={styles.reactionOption}>
                  <Text style={styles.reactionEmoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setReplyTo(active);
                setActive(null);
              }}
              style={styles.sheetRow}>
              <MaterialIcons name="reply" size={22} color={colors.onSurface} />
              <Text style={styles.sheetText}>Reply</Text>
            </Pressable>
            {active?.senderId === ME && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (active) deleteMessage(active.id);
                  setActive(null);
                }}
                style={styles.sheetRow}>
                <MaterialIcons name="delete-outline" size={22} color={colors.error} />
                <Text style={[styles.sheetText, { color: colors.error }]}>Delete message</Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
    minWidth: 0,
  },
  notice: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  messages: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 10,
  },
  messageRow: {
    alignItems: 'flex-start',
  },
  messageRowMine: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 3,
    borderRadius: 16,
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomLeftRadius: 4,
    ...shadow.sm,
  },
  sender: {
    ...typography.labelSm,
    color: colors.primary,
  },
  text: {
    ...typography.bodyLg,
    color: colors.onSurface,
  },
  deleted: {
    ...typography.bodyMd,
    fontStyle: 'italic',
    color: colors.onSurfaceVariant,
  },
  onPrimary: {
    color: colors.onPrimary,
  },
  time: {
    ...typography.labelSm,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    alignSelf: 'flex-end',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  quote: {
    paddingLeft: 8,
    borderLeftWidth: 2,
    borderLeftColor: colors.primaryContainer,
  },
  quoteName: {
    ...typography.labelSm,
    color: colors.primary,
  },
  quoteText: {
    ...typography.bodyMd,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  reactions: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 3,
  },
  reaction: {
    minHeight: 26,
    paddingHorizontal: 8,
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerHigh,
  },
  reactionMine: {
    backgroundColor: colors.primaryFixed,
  },
  reactionText: {
    ...typography.labelSm,
    color: colors.onSurface,
  },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.surfaceContainerLow,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    ...typography.bodyLg,
    color: colors.onSurface,
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerLow,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  sheet: {
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    gap: 4,
  },
  reactionPicker: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 8,
  },
  reactionOption: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionEmoji: {
    fontSize: 28,
    lineHeight: 36,
  },
  sheetRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetText: {
    ...typography.bodyLg,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
  },
}));
