import type { IconName } from '@/types/task';

export type AppNotification = {
  id: string;
  group: 'Today' | 'Yesterday' | 'Earlier';
  category: string;
  time: string;
  message: string;
  icon: IconName;
  iconBg: string;
  iconColor: string;
  read: boolean;
};
