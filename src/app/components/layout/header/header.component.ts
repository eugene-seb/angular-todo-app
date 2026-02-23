import { Component, computed, EventEmitter, inject, Output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { ToolbarModule } from 'primeng/toolbar';
import { Router, RouterModule } from '@angular/router';
import { TodoStoreService } from '../../../store/todo-store.service';
import { CommonModule } from '@angular/common';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { PopoverModule } from 'primeng/popover';
import { ListboxModule } from 'primeng/listbox';
import { DividerModule } from 'primeng/divider';
import { ThemeService } from '../../../services/theme.service';
import { KeyboardShortcutsService } from '../../../services/keyboard-shortcuts.service';
import { AnalyticsService } from '../../../services/analytics.service';
import { SyncService } from '../../../services/sync.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  imports: [
    FormsModule,
    RouterModule,
    ToolbarModule,
    BadgeModule,
    ButtonModule,
    MenuModule,
    AvatarModule,
    CommonModule,
    RouterModule,
    ToolbarModule,
    ButtonModule,
    AvatarModule,
    BadgeModule,
    MenuModule,
    ToggleSwitchModule,
    PopoverModule,
    ListboxModule,
    DividerModule,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
 // Inject services
  private readonly  todoStore = inject(TodoStoreService);
  private readonly themeService = inject(ThemeService);
  private readonly keyboardShortcuts = inject(KeyboardShortcutsService);
  private readonly analytics = inject(AnalyticsService);
  private readonly syncService = inject(SyncService);
  private readonly router = inject(Router);

  @Output() filterChange = new EventEmitter<'all' | 'active' | 'completed'>();

  // ==================== Store Signals ====================
  stats = this.todoStore.stats;
  currentFilter = this.todoStore.filter;
  
  // ==================== Theme ====================
  theme = this.themeService.theme;
  isDarkMode = computed(() => this.theme() === 'dark');

  // ==================== Sync Status ====================
  isOnline = navigator.onLine;
  pendingSyncCount = 0;
  lastSync: Date = new Date();
  syncing = false;

  // ==================== Notifications ====================
  notifications: any[] = [
    {
      id: 1,
      type: 'info',
      icon: 'pi pi-info-circle',
      title: 'Welcome to TodoMaster',
      message: 'Press ? for keyboard shortcuts',
      time: new Date()
    }
  ];

  // ==================== UI State ====================
  showShortcutsHelp = false;

  // ==================== Menu Items ====================
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'pi pi-chart-bar',
      routerLink: ['/dashboard'],
      command: () => this.trackMenuClick('Dashboard')
    },
    {
      label: 'My Tasks',
      icon: 'pi pi-list',
      routerLink: ['/todos'],
      command: () => this.trackMenuClick('My Tasks')
    },
    {
      label: 'About',
      icon: 'pi pi-info-circle',
      routerLink: ['/about'],
      command: () => this.trackMenuClick('About')
    },
    { separator: true },
    {
      label: 'Statistics',
      icon: 'pi pi-chart-line',
      items: [
        {
          label: 'Productivity Report',
          icon: 'pi pi-chart-bar',
          command: () => this.showProductivityReport()
        },
        {
          label: 'Export Data',
          icon: 'pi pi-download',
          command: () => this.exportData()
        }
      ]
    },
    { separator: true },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      items: [
        {
          label: 'Preferences',
          icon: 'pi pi-sliders-h',
          command: () => this.router.navigate(['/settings'])
        },
        {
          label: 'Keyboard Shortcuts',
          icon: 'pi pi-key',
          command: () => this.showShortcutsHelp = true
        }
      ]
    },
    {
      label: 'Help & Feedback',
      icon: 'pi pi-question-circle',
      command: () => this.router.navigate(['/help'])
    },
    { separator: true },
    {
      label: 'Sign Out',
      icon: 'pi pi-sign-out',
      command: () => this.signOut()
    }
  ];

  // ==================== Keyboard Shortcuts List ====================
  shortcutsList = [
    { key: 'C', description: 'Create new todo' },
    { key: '/', description: 'Focus search' },
    { key: 'G + H', description: 'Go to home' },
    { key: 'G + A', description: 'Go to about' },
    { key: 'F + A', description: 'Show all todos' },
    { key: 'F + C', description: 'Show completed' },
    { key: 'F + P', description: 'Show pending' },
    { key: '?', description: 'Show help' },
    { key: 'ESC', description: 'Clear selection' },
    { key: 'D', description: 'Go to dashboard' }
  ];

  constructor() {
    // Listen for online/offline events
    globalThis.addEventListener('online', () => this.updateOnlineStatus());
    globalThis.addEventListener('offline', () => this.updateOnlineStatus());
    
    // Listen for custom events
    globalThis.addEventListener('open-create-todo', () => this.openCreateForm());
    
    // Get pending sync count periodically
    setInterval(() => this.updateSyncStatus(), 10000);
  }

  // ==================== Filter Methods ====================
  onFilterChange(filter: 'all' | 'active' | 'completed') {
    this.todoStore.setFilter(filter);
    this.analytics.trackEvent({
      category: 'Todo',
      action: 'Filter Changed',
      label: filter
    });
  }

  // ==================== Todo Actions ====================
  openCreateForm() {
    globalThis.dispatchEvent(new CustomEvent('open-create-form'));
    this.analytics.trackEvent({
      category: 'Todo',
      action: 'Open Create Form',
      label: 'Header Button'
    });
  }

  // ==================== Search ====================
  focusSearch() {
    globalThis.dispatchEvent(new CustomEvent('focus-search'));
    this.analytics.trackEvent({
      category: 'UI',
      action: 'Focus Search',
      label: 'Header Button'
    });
  }

  // ==================== Theme ====================
  toggleTheme() {
    this.themeService.toggleTheme();
    this.analytics.trackEvent({
      category: 'UI',
      action: 'Theme Toggle',
      label: this.theme()
    });
  }

  // ==================== Sync Methods ====================
  private updateOnlineStatus() {
    this.isOnline = navigator.onLine;
    this.addNotification({
      type: this.isOnline ? 'success' : 'warning',
      title: this.isOnline ? 'Back Online' : 'Offline Mode',
      message: this.isOnline ? 'Syncing your changes...' : 'Changes will be saved locally',
      icon: this.isOnline ? 'pi pi-cloud' : 'pi pi-cloud-offline'
    });
  }

  private async updateSyncStatus() {
    // Get pending sync count from service
    this.pendingSyncCount = await this.syncService.getPendingCount();
  }

  async forceSync() {
    this.syncing = true;
    await this.syncService.forceSync();
    this.lastSync = new Date();
    this.syncing = false;
    
    this.addNotification({
      type: 'success',
      title: 'Sync Complete',
      message: 'All changes have been synchronized',
      icon: 'pi pi-check-circle'
    });
  }

  // ==================== Notifications ====================
  private addNotification(notification: any) {
    this.notifications.unshift({
      id: Date.now(),
      time: new Date(),
      ...notification
    });
    
    // Keep only last 10 notifications
    if (this.notifications.length > 10) {
      this.notifications.pop();
    }
  }

  onNotificationClick(notification: any) {
    // Handle notification click
    console.log('Notification clicked:', notification);
    // Remove notification
    this.notifications = this.notifications.filter(n => n.id !== notification.id);
  }

  // ==================== Menu Actions ====================
  private trackMenuClick(item: string) {
    this.analytics.trackEvent({
      category: 'Navigation',
      action: 'Menu Click',
      label: item
    });
  }

  private showProductivityReport() {
    const report = this.analytics.getReport();
    console.log('Productivity Report:', report);
    
    this.addNotification({
      type: 'info',
      title: 'Productivity Report',
      message: `You've completed ${this.stats().completed} tasks!`,
      icon: 'pi pi-chart-line'
    });
  }

  private exportData() {
    // Export todos as JSON
    const data = {
      todos: this.todoStore.todos(),
      stats: this.stats(),
      exportDate: new Date()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todos-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    this.addNotification({
      type: 'success',
      title: 'Export Complete',
      message: 'Your data has been exported',
      icon: 'pi pi-download'
    });
  }

  private signOut() {
    this.analytics.trackEvent({
      category: 'User',
      action: 'Sign Out',
      label: 'Header Menu'
    });
    
    // Clear local storage and redirect
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}