import { create } from 'zustand';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
}

export interface SpecialNotification {
  message: string;
  type: 'birthday' | 'announcement';
}

interface NotificationState {
  notifications: AppNotification[];
  specialNotification: SpecialNotification | null;
  isSpecialNotificationVisible: boolean;
  hasDismissedBirthdayNotification: boolean;
  showNotification: (message: string, type: NotificationType, duration?: number) => void;
  removeNotification: (id: string) => void;
  showSpecialNotification: (message: string, type: SpecialNotification['type']) => void;
  hideSpecialNotification: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  specialNotification: null,
  isSpecialNotificationVisible: false,
  hasDismissedBirthdayNotification: false,

  showNotification: (message, type, duration = 3000) => {
    const id = Date.now().toString();
    set((state) => ({
      notifications: [...state.notifications, { id, message, type, duration }],
    }));

    // Auto remove after duration
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, duration);
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  showSpecialNotification: (message, type) => {
    // Check persistence for birthday
    if (type === 'birthday') {
      const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
      const dismissedDate = localStorage.getItem('pawon_birthday_dismissed');

      if (dismissedDate === today) {
        return; // Already dismissed today
      }
    }

    set({
      specialNotification: { message, type },
      isSpecialNotificationVisible: true,
    });
  },

  hideSpecialNotification: () => {
    set((state) => {
      const isBirthday = state.specialNotification?.type === 'birthday';

      if (isBirthday) {
        const today = new Date().toLocaleDateString('en-CA');
        localStorage.setItem('pawon_birthday_dismissed', today);
      }

      return {
        isSpecialNotificationVisible: false,
        hasDismissedBirthdayNotification: state.hasDismissedBirthdayNotification || isBirthday,
      };
    });
  },
}));
