import { createContext } from 'react';
import type { Notification, NotificationSettings } from '../services/notificationService';

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  updateSettings: (settings: Partial<NotificationSettings>) => void;
  requestPermission: () => Promise<NotificationPermission>;
  simulateCheckinNotification: (userName: string, projectName: string) => void;
  simulateCheckoutNotification: (userName: string, workDuration: number) => void;
  simulateLeaveApprovalNotification: (leaveType: string, startDate: string, endDate: string) => void;
  simulateLeaveRejectionNotification: (leaveType: string, reason: string) => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
