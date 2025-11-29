
import { create } from 'zustand';
import { ShiftAssignment, ShiftType, SHIFT_COLORS } from '../types';
import { shiftApi, getShiftTimes } from '../services/api';
import { useNotificationStore } from './notificationStore';

interface ShiftState {
  shifts: ShiftAssignment[];
  isLoading: boolean;
  fetchMonthlyShifts: (month: number, year: number) => Promise<void>;
  generateDefaults: (month: number, year: number) => Promise<void>;
  updateShift: (id: string, type: ShiftType) => Promise<boolean>;
  saveShift: (employeeId: string, date: string, type: ShiftType) => Promise<boolean>;
  publishShifts: (month: number, year: number) => Promise<boolean>;
}

export const useShiftStore = create<ShiftState>((set, get) => ({
  shifts: [],
  isLoading: false,

  saveShift: async (employeeId, date, type) => {
    try {
      const { start, end } = getShiftTimes(type, date);
      const color = SHIFT_COLORS[type];

      const res = await shiftApi.save({
        employeeId,
        date,
        type,
        startTime: start,
        endTime: end,
        color: color
      });
      if (res.success && res.data) {
        set(state => {
          // Check if exists to update or append
          const exists = state.shifts.some(s => s.id === res.data!.id);
          if (exists) {
            return { shifts: state.shifts.map(s => s.id === res.data!.id ? res.data! : s) };
          }
          return { shifts: [...state.shifts, res.data!] };
        });
        useNotificationStore.getState().showNotification('Shift berhasil disimpan', 'success');
        return true;
      }
      useNotificationStore.getState().showNotification(res.message || 'Gagal menyimpan shift', 'error');
      return false;
    } catch (e) {
      useNotificationStore.getState().showNotification('Terjadi kesalahan sistem', 'error');
      return false;
    }
  },

  fetchMonthlyShifts: async (month, year) => {
    set({ isLoading: true });
    try {
      const res = await shiftApi.getMonthly(month, year);
      if (res.success && res.data) {
        set({ shifts: res.data });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  generateDefaults: async (month, year) => {
    set({ isLoading: true });
    try {
      const res = await shiftApi.generateDefaults(month, year);
      if (res.success && res.data) {
        set({ shifts: res.data });
        useNotificationStore.getState().showNotification('Draft jadwal berhasil dibuat', 'success');
      }
    } finally {
      set({ isLoading: false });
    }
  },

  updateShift: async (id, type) => {
    try {
      // Note: The API 'save' method likely handles upsert based on employeeId + date
      // But here we have 'id' (assignment ID).
      // If the API only has 'save' which takes {employeeId, date, type}, we might need to find the shift first to get date/empId?
      // Or we assume 'save' is smart enough.
      // However, looking at the store state, we have the full shift object.
      const currentShift = get().shifts.find(s => s.id === id);
      if (!currentShift) return false;

      const { start, end } = getShiftTimes(type, currentShift.date);
      const color = SHIFT_COLORS[type];

      const res = await shiftApi.save({
        employeeId: currentShift.employeeId,
        date: currentShift.date,
        type: type,
        startTime: start,
        endTime: end,
        color: color
      });

      if (res.success && res.data) {
        set(state => ({
          shifts: state.shifts.map(s => s.id === id ? res.data! : s)
        }));
        useNotificationStore.getState().showNotification('Shift berhasil diupdate', 'success');
        return true;
      }
      useNotificationStore.getState().showNotification('Gagal mengupdate shift', 'error');
      return false;
    } catch (e) {
      useNotificationStore.getState().showNotification('Terjadi kesalahan', 'error');
      return false;
    }
  },

  publishShifts: async (month, year) => {
    set({ isLoading: true });
    try {
      const res = await shiftApi.publish(month, year);
      if (res.success) {
        set(state => ({
          shifts: state.shifts.map(s => ({ ...s, isPublished: true }))
        }));
        useNotificationStore.getState().showNotification('Jadwal berhasil dipublikasikan ke karyawan!', 'success');
        return true;
      }
      useNotificationStore.getState().showNotification('Gagal mempublikasikan jadwal', 'error');
      return false;
    } finally {
      set({ isLoading: false });
    }
  }
}));