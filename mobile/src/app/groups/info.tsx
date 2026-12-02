import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, ChipRow, DangerButton, Field, FormScreen, Panel } from '@/components/common/form';
import { Toggle } from '@/components/common/toggle';
import {
  ME,
  contactName,
  deleteGroup,
  inviteMembers,
  isAdmin,
  leaveGroup,
  removeMember,
  setBlocked,
  setMemberRole,
  toggleMute,
  useContacts,
  useGroup,
} from '@/store/groups-store';
import { colors, fontFamily, themed, typography } from '@/theme';
import { confirmDelete } from '@/utils/confirm';

export default function GroupInfoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = useGroup(id);
  const contacts = useContacts();
  const [inviting, setInviting] = useState(false);

  if (!group) {
    return (
      <FormScreen title="Group">
        <Text style={styles.body}>This group no longer exists.</Text>
      </FormScreen>
    );
  }

  const admin = isAdmin(group);
  const invitable = contacts.filter(
    (c) => !c.blocked && !group.members.some((m) => m.contactId === c.id),
  );
  const directContact = group.direct ? group.members.find((m) => m.contactId !== ME)?.contactId : undefined;
  const contact = contacts.find((c) => c.id === directContact);

  const memberActions = (contactId: string, role: 'admin' | 'member') => {
    Alert.alert(contactName(contactId), undefined, [
      {
        text: role === 'admin' ? 'Remove as admin' : 'Make admin',
        onPress: () => setMemberRole(group.id, contactId, role === 'admin' ? 'member' : 'admin'),
      },
      { text: 'Remove from group', style: 'destructive', onPress: () => removeMember(group.id, contactId) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const report = () =>
    Alert.alert('Report sent', 'Demo only: no report leaves this device until a backend exists.');

  return (
    <FormScreen
      title={group.direct ? 'Chat Info' : 'Group Info'}
      right={
        admin && !group.direct ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit group"
            hitSlop={8}
            onPress={() => router.push({ pathname: '/groups/edit', params: { id: group.id } })}>
            <MaterialIcons name="edit" size={22} color={colors.primary} />
          </Pressable>
        ) : undefined
      }>
      <View style={styles.hero}>
        <Text style={styles.display}>{group.name}</Text>
        {!!group.description && <Text style={styles.body}>{group.description}</Text>}
      </View>

      <Panel>
        <View style={styles.toggleRow}>
          <Text style={styles.rowText}>Mute notifications</Text>
          <Toggle value={group.muted} onChange={() => toggleMute(group.id)} label="Mute notifications" />
        </View>
      </Panel>

      {group.direct && contact && (
        <Panel>
          <Field label={`@${contact.username}`}>
            <ChipRow>
              <Chip
                label={contact.blocked ? 'Unblock' : 'Block'}
                icon="block"
                danger={!contact.blocked}
                onPress={() => setBlocked(contact.id, !contact.blocked)}
              />
              <Chip label="Report" icon="flag" danger onPress={report} />
            </ChipRow>
          </Field>
        </Panel>
      )}

      {!group.direct && (
        <Panel>
          <Field label={`Members (${group.members.length})`}>
            {group.members.map((m) => {
              const canManage = admin && m.contactId !== ME;
              return (
                <Pressable
                  key={m.contactId}
                  accessibilityRole={canManage ? 'button' : undefined}
                  disabled={!canManage}
                  onPress={() => memberActions(m.contactId, m.role)}
                  style={styles.member}>
                  <MaterialIcons name="person-outline" size={20} color={colors.primary} />
                  <Text style={styles.rowText}>{contactName(m.contactId)}</Text>
                  {m.status === 'invited' && <Text style={styles.tag}>Invited</Text>}
                  {m.role === 'admin' && <Text style={styles.tag}>Admin</Text>}
                  {canManage && <MaterialIcons name="more-vert" size={20} color={colors.outline} />}
                </Pressable>
              );
            })}
          </Field>
          {admin && (
            <>
              <Chip
                label={inviting ? 'Done' : 'Invite people'}
                icon="person-add"
                active={inviting}
                onPress={() => setInviting((v) => !v)}
              />
              {inviting && (
                <ChipRow>
                  {invitable.length === 0 && <Text style={styles.body}>Everyone is already invited.</Text>}
                  {invitable.map((c) => (
                    <Chip key={c.id} label={c.name} icon="add" onPress={() => inviteMembers(group.id, [c.id])} />
                  ))}
                </ChipRow>
              )}
            </>
          )}
        </Panel>
      )}

      {!group.direct && (
        <DangerButton
          label="Leave group"
          onPress={() =>
            confirmDelete('Leave group?', 'You will no longer see its messages.', () => {
              leaveGroup(group.id);
              router.dismissAll();
              router.navigate('/groups');
            }, 'Leave')
          }
        />
      )}
      {(admin || group.direct) && (
        <DangerButton
          label={group.direct ? 'Delete chat' : 'Delete group'}
          onPress={() =>
            confirmDelete(
              group.direct ? 'Delete chat?' : 'Delete group?',
              'All messages will be deleted.',
              () => {
                router.dismissAll();
                router.navigate('/groups');
                deleteGroup(group.id);
              },
            )
          }
        />
      )}
    </FormScreen>
  );
}

const styles = themed(() => StyleSheet.create({
  hero: {
    gap: 4,
  },
  display: {
    ...typography.displayLgMobile,
    color: colors.onSurface,
  },
  body: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
  },
  toggleRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowText: {
    ...typography.bodyMd,
    fontFamily: fontFamily.semiBold,
    color: colors.onSurface,
    flex: 1,
  },
  member: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tag: {
    ...typography.labelSm,
    color: colors.primary,
  },
}));
