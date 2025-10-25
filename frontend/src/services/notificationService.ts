
export interface Notification {
  id: string;
  type: 'checkin' | 'checkout' | 'leave_approval' | 'leave_rejection' | 'attendance_reminder' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: Record<string, unknown>;
  userId: string;
}

export interface NotificationSettings {
  checkinNotifications: boolean;
  checkoutNotifications: boolean;
  leaveNotifications: boolean;
  reminderNotifications: boolean;
  systemNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

class NotificationService {
  private notifications: Notification[] = [];
  private settings: NotificationSettings = {
    checkinNotifications: true,
    checkoutNotifications: true,
    leaveNotifications: true,
    reminderNotifications: true,
    systemNotifications: true,
    emailNotifications: true,
    pushNotifications: true,
  };
  private listeners: Array<(notifications: Notification[]) => void> = [];
  private checkInterval: number | null = null;

  constructor() {
    this.loadSettings();
    this.startPeriodicCheck();
  }

  // Load notification settings from localStorage
  private loadSettings(): void {
    const saved = localStorage.getItem('notificationSettings');
    if (saved) {
      this.settings = { ...this.settings, ...JSON.parse(saved) };
    }
  }

  // Save notification settings to localStorage
  private saveSettings(): void {
    localStorage.setItem('notificationSettings', JSON.stringify(this.settings));
  }

  // Start periodic check for new notifications
  private startPeriodicCheck(): void {
    if (this.checkInterval) {
      window.clearInterval(this.checkInterval);
    }

    this.checkInterval = window.setInterval(() => {
      this.checkForNewNotifications();
    }, 30000); // Check every 30 seconds
  }

  // Check for new notifications from server
  private async checkForNewNotifications(): Promise<void> {
    try {
      // This would typically be a real API call
      // For now, we'll simulate with local notifications
      await this.simulateNewNotifications();
    } catch (error) {
      console.error('Error checking for notifications:', error);
    }
  }

  // Simulate new notifications (replace with real API calls)
  private async simulateNewNotifications(): Promise<void> {
    // Simulate attendance reminders
    if (this.settings.reminderNotifications) {
      const now = new Date();
      const hour = now.getHours();
      
      // Morning reminder at 8:00 AM
      if (hour === 8 && now.getMinutes() < 5) {
        this.addNotification({
          type: 'attendance_reminder',
          title: 'Nhắc nhở chấm công',
          message: 'Đã đến giờ làm việc. Hãy check-in để bắt đầu ngày làm việc!',
          timestamp: now,
          read: false,
          userId: 'current_user',
        });
      }

      // Evening reminder at 5:00 PM
      if (hour === 17 && now.getMinutes() < 5) {
        this.addNotification({
          type: 'attendance_reminder',
          title: 'Nhắc nhở tan ca',
          message: 'Đã đến giờ tan ca. Hãy check-out để kết thúc ngày làm việc!',
          timestamp: now,
          read: false,
          userId: 'current_user',
        });
      }
    }
  }

  // Add a new notification
  public addNotification(notification: Omit<Notification, 'id'> & { id?: string }): void {
    const newNotification: Notification = {
      ...notification,
      id: notification.id || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    this.notifications.unshift(newNotification);
    
    // Keep only last 100 notifications
    if (this.notifications.length > 100) {
      this.notifications = this.notifications.slice(0, 100);
    }

    this.notifyListeners();

    // Show browser notification if enabled
    if (this.settings.pushNotifications && 'Notification' in window) {
      this.showBrowserNotification(newNotification);
    }
  }

  // Show browser notification
  private showBrowserNotification(notification: Notification): void {
    if (Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/icons/icon-192x192.svg',
        badge: '/icons/icon-72x72.svg',
        tag: notification.id,
        requireInteraction: false,
        silent: false,
      });

      browserNotification.onclick = () => {
        window.focus();
        browserNotification.close();
        this.markAsRead(notification.id);
      };

      // Auto close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    }
  }

  // Get all notifications
  public getNotifications(): Notification[] {
    return [...this.notifications];
  }

  // Get unread notifications count
  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  // Mark notification as read
  public markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.notifyListeners();
    }
  }

  // Mark all notifications as read
  public markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.notifyListeners();
  }

  // Delete notification
  public deleteNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.notifyListeners();
  }

  // Clear all notifications
  public clearAllNotifications(): void {
    this.notifications = [];
    this.notifyListeners();
  }

  // Get notification settings
  public getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  // Update notification settings
  public updateSettings(newSettings: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
    this.notifyListeners();
  }

  // Request notification permission
  public async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission;
    }

    return Notification.permission;
  }

  // Subscribe to notification changes
  public subscribe(listener: (notifications: Notification[]) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener([...this.notifications]);
      } catch (error) {
        console.error('Error notifying listener:', error);
      }
    });
  }

  // Simulate check-in notification
  public simulateCheckinNotification(userName: string, projectName: string): void {
    if (this.settings.checkinNotifications) {
      this.addNotification({
        type: 'checkin',
        title: 'Check-in thành công',
        message: `${userName} đã check-in tại ${projectName}`,
        timestamp: new Date(),
        read: false,
        userId: 'current_user',
        data: { userName, projectName },
      });
    }
  }

  // Simulate check-out notification
  public simulateCheckoutNotification(userName: string, workDuration: number): void {
    if (this.settings.checkoutNotifications) {
      this.addNotification({
        type: 'checkout',
        title: 'Check-out thành công',
        message: `${userName} đã check-out sau ${workDuration.toFixed(1)} giờ làm việc`,
        timestamp: new Date(),
        read: false,
        userId: 'current_user',
        data: { userName, workDuration },
      });
    }
  }

  // Simulate leave approval notification
  public simulateLeaveApprovalNotification(leaveType: string, startDate: string, endDate: string): void {
    if (this.settings.leaveNotifications) {
      this.addNotification({
        type: 'leave_approval',
        title: 'Đơn xin nghỉ phép được duyệt',
        message: `Đơn xin nghỉ ${leaveType} từ ${startDate} đến ${endDate} đã được duyệt`,
        timestamp: new Date(),
        read: false,
        userId: 'current_user',
        data: { leaveType, startDate, endDate },
      });
    }
  }

  // Simulate leave rejection notification
  public simulateLeaveRejectionNotification(leaveType: string, reason: string): void {
    if (this.settings.leaveNotifications) {
      this.addNotification({
        type: 'leave_rejection',
        title: 'Đơn xin nghỉ phép bị từ chối',
        message: `Đơn xin nghỉ ${leaveType} bị từ chối. Lý do: ${reason}`,
        timestamp: new Date(),
        read: false,
        userId: 'current_user',
        data: { leaveType, reason },
      });
    }
  }

  // Cleanup
  public destroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.listeners = [];
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;
