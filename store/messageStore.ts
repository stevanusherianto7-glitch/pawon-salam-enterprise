import { create } from 'zustand';
import { messageApi } from '../services/api';

interface MessageState {
    unreadCount: number;
    isLoading: boolean;
    fetchMessages: (userId: string, role: string) => Promise<void>;
}

export const useMessageStore = create<MessageState>((set) => ({
    unreadCount: 0,
    isLoading: false,

    fetchMessages: async (userId, role) => {
        set({ isLoading: true });
        try {
            const res = await messageApi.getUnreadCount(userId, role);
            if (res.success && res.data) {
                set({ unreadCount: res.data.count });
            }
        } catch (error) {
            console.error('Failed to fetch messages', error);
        } finally {
            set({ isLoading: false });
        }
    },
}));
