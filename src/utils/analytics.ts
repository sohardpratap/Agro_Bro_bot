// Analytics and usage tracking for production system
export interface AnalyticsEvent {
  event: string;
  category: string;
  properties?: Record<string, any>;
  timestamp: Date;
  userId?: string;
  sessionId: string;
}

export class AnalyticsManager {
  private static instance: AnalyticsManager;
  private sessionId: string;
  private userId?: string;
  private events: AnalyticsEvent[] = [];
  private isEnabled: boolean = true;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.loadUserId();
  }

  static getInstance(): AnalyticsManager {
    if (!AnalyticsManager.instance) {
      AnalyticsManager.instance = new AnalyticsManager();
    }
    return AnalyticsManager.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadUserId(): void {
    this.userId = localStorage.getItem('agro-buddy-user-id') || undefined;
  }

  setUserId(userId: string): void {
    this.userId = userId;
    localStorage.setItem('agro-buddy-user-id', userId);
  }

  track(event: string, category: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) return;

    // Validate inputs
    if (!event || typeof event !== 'string') {
      console.warn('Analytics event name must be a non-empty string');
      return;
    }
    
    if (!category || typeof category !== 'string') {
      console.warn('Analytics category must be a non-empty string');
      return;
    }

    const analyticsEvent: AnalyticsEvent = {
      event: event.slice(0, 100), // Limit event name length
      category: category.slice(0, 50), // Limit category length
      properties,
      timestamp: new Date(),
      userId: this.userId,
      sessionId: this.sessionId
    };

    this.events.push(analyticsEvent);
    
    // Limit stored events to prevent memory issues
    if (this.events.length > 1000) {
      this.events = this.events.slice(-500); // Keep last 500 events
    }
    
    this.sendEvent(analyticsEvent);
  }

  private async sendEvent(event: AnalyticsEvent): Promise<void> {
    if (!this.isEnabled) return;
    
    // In production, this would send to your analytics service
    console.log('Analytics Event:', event);
    
    try {
    // Example: Send to Google Analytics, Mixpanel, or custom endpoint
    // await fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(event)
    // });
    } catch (error) {
      console.error('Analytics send error:', error);
      // Don't throw error to avoid breaking app functionality
    }
  }

  // Common tracking methods
  trackConversationStart(): void {
    this.track('conversation_started', 'engagement');
  }

  trackMessageSent(messageLength: number, hasMedia: boolean): void {
    this.track('message_sent', 'engagement', {
      messageLength,
      hasMedia
    });
  }

  trackFeatureUsed(feature: string): void {
    this.track('feature_used', 'interaction', { feature });
  }

  trackError(error: string, context?: string): void {
    this.track('error_occurred', 'error', { error, context });
  }

  trackSettingsChanged(setting: string, value: any): void {
    this.track('settings_changed', 'configuration', { setting, value });
  }

  trackExport(type: 'conversation' | 'all_data'): void {
    this.track('data_exported', 'data_management', { type });
  }

  trackImport(success: boolean): void {
    this.track('data_imported', 'data_management', { success });
  }

  // Performance tracking
  trackPerformance(metric: string, value: number, unit: string): void {
    this.track('performance_metric', 'performance', {
      metric,
      value,
      unit
    });
  }

  // User engagement metrics
  getSessionDuration(): number {
    const sessionStart = parseInt(this.sessionId.split('_')[1]);
    return Date.now() - sessionStart;
  }

  getEventCount(): number {
    return this.events.length;
  }

  // Privacy controls
  setEnabled(enabled: boolean): void {
    try {
      this.isEnabled = enabled;
      localStorage.setItem('agro-buddy-analytics-enabled', enabled.toString());
    } catch (error) {
      console.error('Error saving analytics preference:', error);
    }
  }

  isAnalyticsEnabled(): boolean {
    try {
      const stored = localStorage.getItem('agro-buddy-analytics-enabled');
      return stored !== null ? stored === 'true' : this.isEnabled;
    } catch (error) {
      console.error('Error reading analytics preference:', error);
      return this.isEnabled;
    }
  }
}

// Utility functions for common tracking
export const analytics = AnalyticsManager.getInstance();

export const trackPageView = (page: string) => {
  analytics.track('page_view', 'navigation', { page });
};

export const trackUserAction = (action: string, context?: Record<string, any>) => {
  analytics.track('user_action', 'interaction', { action, ...context });
};

export const trackError = (error: Error, context?: string) => {
  analytics.trackError(error.message, context);
};