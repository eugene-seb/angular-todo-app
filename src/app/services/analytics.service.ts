import { Injectable, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TodoStoreService } from '../store/todo-store.service';
import { environment } from '../../environments/environment';

interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly events: AnalyticsEvent[] = [];
  private readonly router = inject(Router);
  private readonly todoStore = inject(TodoStoreService);

  constructor() {
    this.trackPageViews();
    this.trackTodoMetrics();
  }

  /**
   * Track page views
   */
  private trackPageViews(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.trackEvent({
          category: 'Navigation',
          action: 'Page View',
          label: event.urlAfterRedirects,
        });
      });
  }

  /**
   * Track todo metrics
   */
  private trackTodoMetrics(): void {
    // Track when todos change
    setInterval(() => {
      const stats = this.todoStore.stats();

      this.trackEvent({
        category: 'Metrics',
        action: 'Todo Stats',
        value: stats.total,
        label: `Active: ${stats.active}, Completed: ${stats.completed}`,
      });
    }, 300000); // Every 5 minutes
  }

  /**
   * Track custom event
   */
  trackEvent(event: Omit<AnalyticsEvent, 'timestamp'>): void {
    const fullEvent = {
      ...event,
      timestamp: new Date(),
    };

    this.events.push(fullEvent);
    this.sendToServer(fullEvent);

    // Log in development
    if (!environment.production) {
      console.log('📊 Analytics:', fullEvent);
    }
  }

  /**
   * Send event to analytics server
   */
  private sendToServer(event: AnalyticsEvent): void {
    // In production, send to your analytics service
    // For now, we'll just store in localStorage
    this.saveToLocalStorage(event);
  }

  /**
   * Save event to localStorage for demo
   */
  private saveToLocalStorage(event: AnalyticsEvent): void {
    const stored = localStorage.getItem('analytics_events');
    const events = stored ? JSON.parse(stored) : [];
    events.push(event);

    // Keep only last 100 events
    if (events.length > 100) {
      events.shift();
    }

    localStorage.setItem('analytics_events', JSON.stringify(events));
  }

  /**
   * Get analytics report
   */
  getReport(): any {
    const events = this.events;

    return {
      totalEvents: events.length,
      pageViews: events.filter((e) => e.category === 'Navigation').length,
      todoInteractions: events.filter((e) => e.category === 'Todo').length,
      averageSessionDuration: this.calculateAverageSessionDuration(),
      mostVisitedPages: this.getMostVisitedPages(),
    };
  }

  private calculateAverageSessionDuration(): number {
    // Simplified calculation
    return 180000; // 3 minutes in ms
  }

  private getMostVisitedPages(): any[] {
    const pageCounts = new Map<string, number>();

    this.events
      .filter((e) => e.category === 'Navigation')
      .forEach((e) => {
        const count = pageCounts.get(e.label!) || 0;
        pageCounts.set(e.label!, count + 1);
      });

    return Array.from(pageCounts.entries())
      .map(([page, count]) => ({ page, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}
