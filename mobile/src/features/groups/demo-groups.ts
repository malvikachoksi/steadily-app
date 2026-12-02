import type { ChatGroup, Contact, Message } from '@/types/group';

export const ME = 'me';

export const demoContacts: Contact[] = [
  { id: 'c-ravi', name: 'Ravi Sharma', username: 'ravi', blocked: false },
  { id: 'c-mom', name: 'Mom', username: 'sunita', blocked: false },
  { id: 'c-anu', name: 'Anu Sharma', username: 'anu', blocked: false },
  { id: 'c-neha', name: 'Neha Kapoor', username: 'neha', blocked: false },
  { id: 'c-karan', name: 'Karan Mehta', username: 'karan', blocked: false },
  { id: 'c-isha', name: 'Isha Rao', username: 'isha', blocked: false },
  { id: 'c-dev', name: 'Dev Patel', username: 'dev', blocked: false },
];

function joined(contactId: string, role: 'admin' | 'member' = 'member') {
  return { contactId, role, status: 'joined' as const };
}

export const demoGroups: ChatGroup[] = [
  {
    id: 'g-family',
    name: 'Family Group',
    description: 'Just us. Plans, photos and reminders.',
    direct: false,
    muted: false,
    members: [joined(ME, 'admin'), joined('c-ravi', 'admin'), joined('c-mom'), joined('c-anu')],
  },
  {
    id: 'g-friends',
    name: 'Close Friends',
    description: 'Weekend plans and bad jokes.',
    direct: false,
    muted: false,
    members: [
      joined(ME),
      joined('c-neha', 'admin'),
      joined('c-karan'),
      { contactId: 'c-isha', role: 'member', status: 'invited' },
    ],
  },
  {
    id: 'g-direct-neha',
    name: 'Neha Kapoor',
    description: '',
    direct: true,
    muted: false,
    members: [joined(ME), joined('c-neha')],
  },
  {
    id: 'g-book',
    name: 'Book Club',
    description: 'One book a month, no pressure.',
    direct: false,
    muted: false,
    members: [{ contactId: ME, role: 'member', status: 'invited' }, joined('c-isha', 'admin'), joined('c-dev')],
  },
];

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60000).toISOString();
}

function message(
  id: string,
  groupId: string,
  senderId: string,
  text: string,
  ago: number,
  extra: Partial<Message> = {},
): Message {
  return {
    id,
    groupId,
    senderId,
    text,
    reactions: {},
    deleted: false,
    sentAt: minutesAgo(ago),
    readBy: [senderId],
    ...extra,
  };
}

export const demoMessages: Message[] = [
  message('m1', 'g-family', 'c-mom', 'Did everyone eat?', 1500),
  message('m2', 'g-family', 'c-ravi', 'Yes, had dinner at 8.', 1490, { replyTo: 'm1', readBy: ['c-ravi', ME] }),
  message('m3', 'g-family', ME, 'Same here. Sleep well!', 1480, { reactions: { '❤️': ['c-mom'] }, readBy: [ME, 'c-mom', 'c-ravi'] }),
  message('m4', 'g-family', 'c-anu', 'Can someone pick me up on Saturday?', 300),
  message('m5', 'g-family', ME, 'I can come at 5.', 290, { replyTo: 'm4', reactions: { '👍': ['c-anu', 'c-ravi'] }, readBy: [ME, 'c-anu'] }),
  message('m6', 'g-family', 'c-mom', 'Good morning!', 45),
  message('m7', 'g-friends', 'c-neha', 'Lonavala this weekend?', 1600),
  message('m8', 'g-friends', 'c-karan', 'I am in. Leaving at 6 AM?', 1590, { reactions: { '🔥': ['c-neha'] } }),
  message('m9', 'g-friends', ME, 'See you soon', 1500, { readBy: [ME, 'c-neha', 'c-karan'] }),
  message('m10', 'g-direct-neha', 'c-neha', 'How was the checkup?', 4300),
  message('m11', 'g-direct-neha', ME, 'All normal, just low vitamin D.', 4280, { readBy: [ME, 'c-neha'] }),
  message('m12', 'g-book', 'c-isha', 'Starting Atomic Habits next week. Join us?', 200),
];
