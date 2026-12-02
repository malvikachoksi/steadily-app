import { useSyncExternalStore } from 'react';

import { ME, demoContacts, demoGroups, demoMessages } from '@/features/groups/demo-groups';
import type { ChatGroup, Contact, GroupMember, MemberRole, Message } from '@/types/group';
import { newId } from '@/utils/id';

export { ME };

let contacts: Contact[] = demoContacts;
let groups: ChatGroup[] = demoGroups;
let messages: Message[] = demoMessages;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function patchGroup(id: string, update: (g: ChatGroup) => ChatGroup) {
  groups = groups.map((g) => (g.id === id ? update(g) : g));
  emit();
}

export function myMembership(group: ChatGroup) {
  return group.members.find((m) => m.contactId === ME);
}

export function isAdmin(group: ChatGroup) {
  return myMembership(group)?.role === 'admin';
}

export function useContacts() {
  return useSyncExternalStore(subscribe, () => contacts, () => contacts);
}

export function useGroups() {
  return useSyncExternalStore(subscribe, () => groups, () => groups);
}

export function useGroup(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => groups.find((g) => g.id === id), () => groups.find((g) => g.id === id));
}

export function useAllMessages() {
  return useSyncExternalStore(subscribe, () => messages, () => messages);
}

export function contactName(id: string) {
  if (id === ME) return 'You';
  return contacts.find((c) => c.id === id)?.name ?? 'Unknown';
}

// No backend here, so invitees "accept" on a timer to show a group going active
function simulateJoin(groupId: string, contactIds: string[]) {
  setTimeout(() => {
    patchGroup(groupId, (g) => ({
      ...g,
      members: g.members.map((m) =>
        contactIds.includes(m.contactId) ? { ...m, status: 'joined' } : m,
      ),
    }));
  }, 4000);
}

export function createGroup(input: { name: string; description: string; image?: string; memberIds: string[] }) {
  const id = newId('g');
  const members: GroupMember[] = [
    { contactId: ME, role: 'admin', status: 'joined' },
    ...input.memberIds.map((contactId) => ({ contactId, role: 'member' as const, status: 'invited' as const })),
  ];
  groups = [
    { id, name: input.name, description: input.description, image: input.image, direct: false, muted: false, members },
    ...groups,
  ];
  emit();
  simulateJoin(id, input.memberIds);
  return id;
}

export function updateGroup(id: string, patch: Pick<ChatGroup, 'name' | 'description' | 'image'>) {
  patchGroup(id, (g) => ({ ...g, ...patch }));
}

export function deleteGroup(id: string) {
  groups = groups.filter((g) => g.id !== id);
  messages = messages.filter((m) => m.groupId !== id);
  emit();
}

export function leaveGroup(id: string) {
  patchGroup(id, (g) => {
    const members = g.members.filter((m) => m.contactId !== ME);
    const hasAdmin = members.some((m) => m.role === 'admin');
    return {
      ...g,
      members: hasAdmin ? members : members.map((m, i) => (i === 0 ? { ...m, role: 'admin' as const } : m)),
    };
  });
}

export function acceptInvite(id: string) {
  patchGroup(id, (g) => ({
    ...g,
    members: g.members.map((m) => (m.contactId === ME ? { ...m, status: 'joined' } : m)),
  }));
}

export function rejectInvite(id: string) {
  leaveGroup(id);
}

export function toggleMute(id: string) {
  patchGroup(id, (g) => ({ ...g, muted: !g.muted }));
}

export function inviteMembers(id: string, contactIds: string[]) {
  patchGroup(id, (g) => ({
    ...g,
    members: [
      ...g.members,
      ...contactIds.map((contactId) => ({ contactId, role: 'member' as const, status: 'invited' as const })),
    ],
  }));
  simulateJoin(id, contactIds);
}

export function removeMember(id: string, contactId: string) {
  patchGroup(id, (g) => ({ ...g, members: g.members.filter((m) => m.contactId !== contactId) }));
}

export function setMemberRole(id: string, contactId: string, role: MemberRole) {
  patchGroup(id, (g) => ({
    ...g,
    members: g.members.map((m) => (m.contactId === contactId ? { ...m, role } : m)),
  }));
}

export function setBlocked(contactId: string, blocked: boolean) {
  contacts = contacts.map((c) => (c.id === contactId ? { ...c, blocked } : c));
  emit();
}

export function openDirectChat(contactId: string) {
  const existing = groups.find(
    (g) => g.direct && g.members.some((m) => m.contactId === contactId),
  );
  if (existing) return existing.id;
  const id = newId('g');
  groups = [
    {
      id,
      name: contactName(contactId),
      description: '',
      direct: true,
      muted: false,
      members: [
        { contactId: ME, role: 'member', status: 'joined' },
        { contactId, role: 'member', status: 'joined' },
      ],
    },
    ...groups,
  ];
  emit();
  return id;
}

export function sendMessage(groupId: string, input: { text: string; image?: string; replyTo?: string }) {
  // Membership is checked on every chat write, as a real API must do
  const group = groups.find((g) => g.id === groupId);
  if (group && myMembership(group)?.status === 'joined') {
    messages = [
      ...messages,
      {
        id: newId('m'),
        groupId,
        senderId: ME,
        text: input.text,
        image: input.image,
        replyTo: input.replyTo,
        reactions: {},
        deleted: false,
        sentAt: new Date().toISOString(),
        readBy: [ME],
      },
    ];
    emit();
  }
}

export function deleteMessage(id: string) {
  messages = messages.map((m) =>
    m.id === id ? { ...m, deleted: true, text: '', image: undefined, reactions: {} } : m,
  );
  emit();
}

export function toggleReaction(id: string, emoji: string) {
  messages = messages.map((m) => {
    if (m.id !== id) return m;
    const who = m.reactions[emoji] ?? [];
    const next = who.includes(ME) ? who.filter((w) => w !== ME) : [...who, ME];
    const reactions = { ...m.reactions, [emoji]: next };
    if (next.length === 0) delete reactions[emoji];
    return { ...m, reactions };
  });
  emit();
}

export function markRead(groupId: string) {
  if (!messages.some((m) => m.groupId === groupId && !m.readBy.includes(ME))) return;
  messages = messages.map((m) =>
    m.groupId === groupId && !m.readBy.includes(ME) ? { ...m, readBy: [...m.readBy, ME] } : m,
  );
  emit();
}
