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
    if (!options || !options.title || !options.message) {
      console.warn('Notification requires title and message');
      return '';
    }
    
    const id = Date.now().toString();
    
    // Sanitize notification content
    const sanitizedOptions: NotificationOptions = {
      ...options,
      title: options.title.slice(0, 100),
      message: options.message.slice(0, 500),
      type: ['success', 'error', 'warning', 'info'].includes(options.type) ? options.type : 'info'
    };
    
    this.notifications.set(id, sanitizedOptions);
    this.notifyListeners();

    // Auto-remove non-persistent notifications
    if (!sanitizedOptions.persistent) {
      setTimeout(() => {
        this.remove(id);
      }, Math.min(sanitizedOptions.duration || 5000, 30000)); // Max 30 seconds
    }

    // Browser notification if permission granted
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(sanitizedOptions.title, {
          body: sanitizedOptions.message,
          icon: '/favicon.ico',
          tag: id // Prevent duplicate notifications
        });
      } catch (error) {
        console.error('Browser notification error:', error);
      }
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
    if (typeof Notification !== 'undefined' && 'Notification' in window) {
      try {
        return await Notification.requestPermission();
      } catch (error) {
        console.error('Notification permission request error:', error);
        return 'denied';
      }
    }
    return 'denied';
  }
}

// Utility functions for common notifications
export const showSuccessNotification = (message: string) => {
  if (!message || typeof message !== 'string') return;
  NotificationManager.getInstance().show({
    title: 'Success',
    message,
    type: 'success'
  });
};

export const showErrorNotification = (message: string) => {
  if (!message || typeof message !== 'string') return;
  NotificationManager.getInstance().show({
    title: 'Error',
    message,
    type: 'error',
    persistent: true
  });
};

export const showWarningNotification = (message: string) => {
  if (!message || typeof message !== 'string') return;
  NotificationManager.getInstance().show({
    title: 'Warning',
    message,
    type: 'warning',
    duration: 7000
  });
};

export const showInfoNotification = (message: string) => {
  if (!message || typeof message !== 'string') return;
  NotificationManager.getInstance().show({
    title: 'Information',
    message,
    type: 'info'
  });
};