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

    const analyticsEvent: AnalyticsEvent = {
      event,
      category,
      properties,
      timestamp: new Date(),
      userId: this.userId,
      sessionId: this.sessionId
    };

    this.events.push(analyticsEvent);
    this.sendEvent(analyticsEvent);
  }

  private async sendEvent(event: AnalyticsEvent): Promise<void> {
    // In production, this would send to your analytics service
    console.log('Analytics Event:', event);
    
    // Example: Send to Google Analytics, Mixpanel, or custom endpoint
    // await fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(event)
    // });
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
    this.isEnabled = enabled;
    localStorage.setItem('agro-buddy-analytics-enabled', enabled.toString());
  }

  isAnalyticsEnabled(): boolean {
    const stored = localStorage.getItem('agro-buddy-analytics-enabled');
    return stored !== null ? stored === 'true' : this.isEnabled;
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