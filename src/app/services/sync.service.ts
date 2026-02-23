import { Injectable, inject } from '@angular/core';
import { TodoStoreService } from '../store/todo-store.service';
import { TodoService } from './todo.service';
import { Todo } from '../models/todo';
import { MessageService } from 'primeng/api';

interface SyncQueue {
  id?: number;
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class SyncService {
  private readonly dbName = 'TodoAppDB';
  private readonly dbVersion = 1;
  private db: IDBDatabase | null = null;

  private readonly todoStore = inject(TodoStoreService);
  private readonly todoService = inject(TodoService);
  private readonly messageService = inject(MessageService);

  constructor() {
    this.initDB();
    this.setupNetworkListeners();
  }

  /**
   * Initialize IndexedDB
   */
  private initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(new Error(request.error?.message || 'IndexedDB open error'));
      
      request.onsuccess = () => {
        this.db = request.result;
        this.syncWithServer();
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create todos store
        if (!db.objectStoreNames.contains('todos')) {
          const todoStore = db.createObjectStore('todos', { keyPath: 'id' });
          todoStore.createIndex('synced', 'synced');
        }

        // Create sync queue store
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
        }
      };
    });
  }

  /**
   * Setup network status listeners
   */
  private setupNetworkListeners(): void {
    globalThis.addEventListener('online', () => {
      this.messageService.add({
        severity: 'success',
        summary: 'Back Online',
        detail: 'Syncing your changes...',
        life: 3000
      });
      this.syncWithServer();
    });

    globalThis.addEventListener('offline', () => {
      this.messageService.add({
        severity: 'warn',
        summary: 'Offline Mode',
        detail: 'Changes will be saved locally',
        life: 3000
      });
    });
  }

  /**
   * Save todos locally
   */
  async saveTodosLocally(todos: Todo[]): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction(['todos'], 'readwrite');
    const store = transaction.objectStore('todos');

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new Error(transaction.error?.message || 'IndexedDB open error'));

      todos.forEach(todo => {
        store.put({ ...todo, synced: navigator.onLine });
      });
    });
  }

  /**
   * Get local todos
   */
  async getLocalTodos(): Promise<Todo[]> {
    if (!this.db) return [];

    const transaction = this.db.transaction(['todos'], 'readonly');
    const store = transaction.objectStore('todos');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error(request.error?.message || 'IndexedDB open error'));
    });
  }

  /**
   * Add action to sync queue
   */
  async addToSyncQueue(action: 'create' | 'update' | 'delete', data: any): Promise<void> {
    if (navigator.onLine) {
      // If online, execute immediately
      await this.executeAction(action, data);
      return;
    }

    if (!this.db) return;

    const transaction = this.db.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');

    const queueItem: SyncQueue = {
      action,
      data,
      timestamp: Date.now()
    };

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new Error(transaction.error?.message || 'IndexedDB open error'));
      store.add(queueItem);
    });
  }

  /**
 * Get count of pending sync items
 */
async getPendingCount(): Promise<number> {
  if (!this.db) return 0;
  
  const transaction = this.db.transaction(['syncQueue'], 'readonly');
  const store = transaction.objectStore('syncQueue');
  
  return new Promise((resolve, reject) => {
    const request = store.count();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Force sync now
 */
async forceSync(): Promise<void> {
  await this.syncWithServer();
}

/**
 * Check if online
 */
isOnline(): boolean {
  return navigator.onLine;
}

  /**
   * Execute a single action
   */
  private async executeAction(action: string, data: any): Promise<void> {
    switch (action) {
      case 'create':
        await this.todoService.createTodo(data).toPromise();
        break;
      case 'update':
        await this.todoService.updateTodo(data).toPromise();
        break;
      case 'delete':
        await this.todoService.deleteTodo(data.id).toPromise();
        break;
    }
  }

  /**
   * Sync with server when back online
   */
  private async syncWithServer(): Promise<void> {
    if (!navigator.onLine || !this.db) return;

    const transaction = this.db.transaction(['syncQueue'], 'readonly');
    const store = transaction.objectStore('syncQueue');
    
    const request = store.getAll();
    
    request.onsuccess = async () => {
      const queue = request.result;
      
      for (const item of queue) {
        try {
          await this.executeAction(item.action, item.data);
          await this.removeFromQueue(item.id!);
        } catch (error) {
          console.error('Sync failed for item:', item, error);
        }
      }

      // Reload data after sync
      this.todoStore.loadTodos();
    };
  }

  /**
   * Remove item from queue after successful sync
   */
  private async removeFromQueue(id: number): Promise<void> {
    if (!this.db) return;

    const transaction = this.db.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new Error(transaction.error?.message || 'IndexedDB open error'));
      store.delete(id);
    });
  }
}