import { Injectable, NgZone, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TodoStoreService } from '../store/todo-store.service';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root',
})
export class KeyboardShortcutsService {
  private readonly router = inject(Router);
  private readonly todoStore = inject(TodoStoreService);
  private readonly messageService = inject(MessageService);
  private readonly ngZone = inject(NgZone);

  private shortcuts: { [key: string]: () => void } = {};

  constructor() {
    this.initShortcuts();
    this.setupKeyboardListener();
  }

  private initShortcuts(): void {
    this.shortcuts = {
      c: () => this.createNewTodo(),
      '/': () => this.focusSearch(),
      'g h': () => this.navigateHome(),
      'g a': () => this.navigateToAbout(),
      'f a': () => this.setFilter('all'),
      'f c': () => this.setFilter('completed'),
      'f p': () => this.setFilter('active'),
      '?': () => this.showHelp(),
      escape: () => this.clearSelection(),
    };
  }

  private setupKeyboardListener(): void {
    globalThis.addEventListener('keydown', (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Check for modifier keys
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      const key = event.key.toLowerCase();

      this.ngZone.run(() => {
        if (this.shortcuts[key]) {
          event.preventDefault();
          this.shortcuts[key]();
        }
      });
    });
  }

  private createNewTodo(): void {
    // Emit event to open create form
    globalThis.dispatchEvent(new CustomEvent('open-create-todo'));
    this.showNotification('Press C to create new todo');
  }

  private focusSearch(): void {
    const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
      this.showNotification('Search focused');
    }
  }

  private navigateHome(): void {
    this.router.navigate(['/todos']);
    this.showNotification('Navigated to home');
  }

  private navigateToAbout(): void {
    this.router.navigate(['/about']);
    this.showNotification('Navigated to about');
  }

  private setFilter(filter: 'all' | 'active' | 'completed'): void {
    this.todoStore.setFilter(filter);
    this.showNotification(`Filter set to ${filter}`);
  }

  private clearSelection(): void {
    this.todoStore.selectTodo(null);
    this.showNotification('Selection cleared');
  }

  private showHelp(): void {
    const helpMessage = `
      Keyboard Shortcuts:
      • c - Create new todo
      • / - Focus search
      • g + h - Go to home
      • g + a - Go to about
      • f + a - Show all todos
      • f + c - Show completed
      • f + p - Show pending
      • ? - Show this help
      • esc - Clear selection
    `;

    this.messageService.add({
      severity: 'info',
      summary: 'Keyboard Shortcuts',
      detail: helpMessage,
      life: 8000,
    });
  }

  private showNotification(message: string): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Shortcut',
      detail: message,
      life: 1500,
    });
  }
}
