export type Contact = {
  id: string;
  name: string;
  username: string;
  blocked: boolean;
};

export type MemberRole = 'admin' | 'member';
export type MemberStatus = 'invited' | 'joined';

export type GroupMember = {
  contactId: string;
  role: MemberRole;
  status: MemberStatus;
};

export type ChatGroup = {
  id: string;
  name: string;
  description: string;
  image?: string;
  direct: boolean;
  muted: boolean;
  members: GroupMember[];
};

export type Message = {
  id: string;
  groupId: string;
  senderId: string;
  text: string;
  image?: string;
  replyTo?: string;
  reactions: Record<string, string[]>;
  deleted: boolean;
  sentAt: string;
  readBy: string[];
};
