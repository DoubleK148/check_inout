import React, { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import notificationService from '../services/notificationService';
import type { Notification, NotificationSettings } from '../services/notificationService';
import { NotificationContext, type NotificationContextType } from './NotificationContextDefinition';

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>(notificationService.getSettings());

  useEffect(() => {
    // Load initial notifications
    setNotifications(notificationService.getNotifications());

    // Subscribe to notification changes
    const unsubscribe = notificationService.subscribe((newNotifications) => {
      setNotifications(newNotifications);
    });

    // Request notification permission on first load
    notificationService.requestPermission();

    return () => {
      unsubscribe();
    };
  }, []);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    notificationService.addNotification(notification);
  };

  const markAsRead = (id: string) => {
    notificationService.markAsRead(id);
  };

  const markAllAsRead = () => {
    notificationService.markAllAsRead();
  };

  const deleteNotification = (id: string) => {
    notificationService.deleteNotification(id);
  };

  const clearAllNotifications = () => {
    notificationService.clearAllNotifications();
  };

  const updateSettings = (newSettings: Partial<NotificationSettings>) => {
    notificationService.updateSettings(newSettings);
    setSettings(notificationService.getSettings());
  };

  const requestPermission = () => {
    return notificationService.requestPermission();
  };

  const simulateCheckinNotification = (userName: string, projectName: string) => {
    notificationService.simulateCheckinNotification(userName, projectName);
  };

  const simulateCheckoutNotification = (userName: string, workDuration: number) => {
    notificationService.simulateCheckoutNotification(userName, workDuration);
  };

  const simulateLeaveApprovalNotification = (leaveType: string, startDate: string, endDate: string) => {
    notificationService.simulateLeaveApprovalNotification(leaveType, startDate, endDate);
  };

  const simulateLeaveRejectionNotification = (leaveType: string, reason: string) => {
    notificationService.simulateLeaveRejectionNotification(leaveType, reason);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    settings,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    updateSettings,
    requestPermission,
    simulateCheckinNotification,
    simulateCheckoutNotification,
    simulateLeaveApprovalNotification,
    simulateLeaveRejectionNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

