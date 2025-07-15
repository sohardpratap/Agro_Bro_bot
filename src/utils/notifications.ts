// Notification system for production-level features
export interface NotificationOptions {
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  persistent?: boolean;
}

export class NotificationManager {
  private static instance: NotificationManager;
  private notifications: Map<string, NotificationOptions> = new Map();
  private listeners: Set<(notifications: NotificationOptions[]) => void> = new Set();

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  show(options: NotificationOptions): string {
    const id = Date.now().toString();
    this.notifications.set(id, options);
    this.notifyListeners();

    // Auto-remove non-persistent notifications
    if (!options.persistent) {
      setTimeout(() => {
        this.remove(id);
      }, options.duration || 5000);
    }

    // Browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification(options.title, {
        body: options.message,
        icon: '/favicon.ico'
      });
    }

    return id;
  }

  remove(id: string): void {
    this.notifications.delete(id);
    this.notifyListeners();
  }

  clear(): void {
    this.notifications.clear();
    this.notifyListeners();
  }

  subscribe(listener: (notifications: NotificationOptions[]) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const notifications = Array.from(this.notifications.values());
    this.listeners.forEach(listener => listener(notifications));
  }

  // Request notification permission
  static async requestPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      return await Notification.requestPermission();
    }
    return 'denied';
  }
}

// Utility functions for common notifications
export const showSuccessNotification = (message: string) => {
  NotificationManager.getInstance().show({
    title: 'Success',
    message,
    type: 'success'
  });
};

export const showErrorNotification = (message: string) => {
  NotificationManager.getInstance().show({
    title: 'Error',
    message,
    type: 'error',
    persistent: true
  });
};

export const showWarningNotification = (message: string) => {
  NotificationManager.getInstance().show({
    title: 'Warning',
    message,
    type: 'warning',
    duration: 7000
  });
};

export const showInfoNotification = (message: string) => {
  NotificationManager.getInstance().show({
    title: 'Information',
    message,
    type: 'info'
  });
};