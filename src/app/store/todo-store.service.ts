import { Injectable, signal, computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Todo } from '../models/todo';
import { CreateTodo } from '../models/create-todo';
import { UpdateTodo } from '../models/update-todo';
import { TodoService } from '../services/todo.service';
import { MessageService } from 'primeng/api';
import { Observable, catchError, finalize, of, tap } from 'rxjs';

/**
 * Filter types for todo list
 */
export type TodoFilter = 'all' | 'active' | 'completed';

/**
 * Interface for the store state
 */
interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filter: TodoFilter;
  selectedTodoId: number | null;
}

/**
 * Initial state
 */
const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
  filter: 'all',
  selectedTodoId: null,
};

@Injectable({
  providedIn: 'root',
})
export class TodoStoreService {
  // Inject dependencies
  private readonly todoService = inject(TodoService);
  private readonly messageService = inject(MessageService);

  // ==================== Private Signals (State) ====================

  private readonly todosSignal = signal<Todo[]>(initialState.todos);
  private readonly loadingSignal = signal<boolean>(initialState.loading);
  private readonly errorSignal = signal<string | null>(initialState.error);
  private readonly filterSignal = signal<TodoFilter>(initialState.filter);
  private readonly searchTermSignal = signal<string>('');
  private readonly selectedTodoIdSignal = signal<number | null>(initialState.selectedTodoId);

  // ==================== Public Readonly Signals ====================

  /**
   * All todos (raw data)
   */
  readonly todos = this.todosSignal.asReadonly();

  /**
   * Loading state
   */
  readonly loading = this.loadingSignal.asReadonly();

  /**
   * Error state
   */
  readonly error = this.errorSignal.asReadonly();

  /**
   * Current filter
   */
  readonly filter = this.filterSignal.asReadonly();

  /**
   * Current search term
   */
  readonly searchTerm = this.searchTermSignal.asReadonly();

  /**
   * Selected todo ID
   */
  readonly selectedTodoId = this.selectedTodoIdSignal.asReadonly();

  // ==================== Computed Signals (Derived State) ====================

  /**
   * Filtered todos based on current filter
   */
  readonly filteredTodos = computed(() => {
    const todos = this.todosSignal();
    const filter = this.filterSignal();
    const search = this.searchTermSignal().toLowerCase();

    let filtered = todos;
    switch (filter) {
      case 'active':
        filtered = todos.filter((t) => !t.completed);
        break;
      case 'completed':
        filtered = todos.filter((t) => t.completed);
        break;
      default:
        filtered = todos;
    }

    if (search) {
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(search) || t.description?.toLowerCase().includes(search),
      );
    }

    return filtered;
  });

  /**
   * Statistics about todos
   */
  readonly stats = computed(() => {
    const todos = this.todosSignal();
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const overdue = todos.filter((t) => !t.completed && new Date(t.dueDate) < new Date()).length;
    const highPriority = todos.filter((t) => t.priority === 'high' && !t.completed).length;

    return {
      total,
      completed,
      active,
      overdue,
      highPriority,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
    };
  });

  /**
   * Selected todo (the actual todo object)
   */
  readonly selectedTodo = computed(() => {
    const todos = this.todosSignal();
    const selectedId = this.selectedTodoIdSignal();
    return todos.find((todo) => todo.id === selectedId) || null;
  });

  /**
   * Check if there are any todos
   */
  readonly hasTodos = computed(() => this.todosSignal().length > 0);

  /**
   * Check if there are any completed todos
   */
  readonly hasCompletedTodos = computed(() => this.todosSignal().some((t) => t.completed));

  /**
   * Group todos by priority
   */
  readonly todosByPriority = computed(() => {
    const todos = this.todosSignal();
    return {
      high: todos.filter((t) => t.priority === 'high'),
      medium: todos.filter((t) => t.priority === 'medium'),
      low: todos.filter((t) => t.priority === 'low'),
    };
  });

  /**
   * Todos due today
   */
  readonly todosDueToday = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.todosSignal().filter((todo) => {
      const dueDate = new Date(todo.dueDate);
      return !todo.completed && dueDate >= today && dueDate < tomorrow;
    });
  });

  // ==================== Observable versions (for RxJS interop) ====================

  readonly todos$ = toObservable(this.todosSignal);
  readonly filteredTodos$ = toObservable(this.filteredTodos);
  readonly stats$ = toObservable(this.stats);

  // ==================== Actions (State Modifications) ====================

  /**
   * Load all todos
   */
  loadTodos(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todosSignal.set(todos);
        this.loadingSignal.set(false);
        this.showSuccess('Todos loaded successfully');
      },
      error: (error) => {
        this.errorSignal.set(error.message);
        this.loadingSignal.set(false);
        this.showError('Failed to load todos');
      },
    });
  }

  /**
   * Load todos with RxJS (alternative approach)
   */
  loadTodosRx(): Observable<Todo[]> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.todoService.getTodos().pipe(
      tap({
        next: (todos) => {
          this.todosSignal.set(todos);
          this.showSuccess('Todos loaded successfully');
        },
        error: (error) => {
          this.errorSignal.set(error.message);
          this.showError('Failed to load todos');
        },
      }),
      finalize(() => this.loadingSignal.set(false)),
    );
  }

  /**
   * Search term
   * @param term 
   */
  setSearch(term: string): void {
    this.searchTermSignal.set(term);
  }

  /**
   * Create a new todo
   */
  createTodo(todo: CreateTodo): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.todoService.createTodo(todo).subscribe({
      next: (newTodo) => {
        // Update state immutably
        this.todosSignal.update((todos) => [...todos, newTodo]);
        this.loadingSignal.set(false);
        this.showSuccess('Todo created successfully');
      },
      error: (error) => {
        this.errorSignal.set(error.message);
        this.loadingSignal.set(false);
        this.showError('Failed to create todo');
      },
    });
  }

  /**
   * Update an existing todo
   */
  updateTodo(todo: UpdateTodo): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.todoService.updateTodo(todo).subscribe({
      next: (updatedTodo) => {
        this.todosSignal.update((todos) =>
          todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)),
        );
        this.loadingSignal.set(false);
        this.showSuccess('Todo updated successfully');
      },
      error: (error) => {
        this.errorSignal.set(error.message);
        this.loadingSignal.set(false);
        this.showError('Failed to update todo');
      },
    });
  }

  /**
   * Delete a todo
   */
  deleteTodo(id: number): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.todosSignal.update((todos) => todos.filter((t) => t.id !== id));
        // If the deleted todo was selected, clear selection
        if (this.selectedTodoIdSignal() === id) {
          this.selectedTodoIdSignal.set(null);
        }
        this.loadingSignal.set(false);
        this.showSuccess('Todo deleted successfully');
      },
      error: (error) => {
        this.errorSignal.set(error.message);
        this.loadingSignal.set(false);
        this.showError('Failed to delete todo');
      },
    });
  }

  /**
   * Toggle todo completion
   */
  toggleTodo(id: number): void {
    const todo = this.todosSignal().find((t) => t.id === id);
    if (!todo) return;

    // Optimistic update
    const originalTodo = { ...todo };
    this.todosSignal.update((todos) =>
      todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );

    this.todoService.toggleTodo(todo).subscribe({
      next: (updatedTodo) => {
        this.todosSignal.update((todos) => todos.map((t) => (t.id === id ? updatedTodo : t)));
        this.showSuccess(`Todo marked as ${updatedTodo.completed ? 'completed' : 'active'}`);
      },
      error: (error) => {
        // Rollback on error
        this.todosSignal.update((todos) => todos.map((t) => (t.id === id ? originalTodo : t)));
        this.errorSignal.set(error.message);
        this.showError('Failed to update todo');
      },
    });
  }

  /**
   * Batch delete completed todos
   */
  clearCompleted(): void {
    const completedTodos = this.todosSignal().filter((t) => t.completed);

    if (completedTodos.length === 0) {
      this.showInfo('No completed todos to clear');
      return;
    }

    this.loadingSignal.set(true);

    // Delete each completed todo
    const deleteRequests = completedTodos.map((todo) =>
      this.todoService.deleteTodo(todo.id!).pipe(
        catchError((error) => {
          this.showError(`Failed to delete todo: ${todo.title}`);
          return of(null);
        }),
      ),
    );

    // Wait for all delete requests to complete
    Promise.all(deleteRequests.map((req) => req.toPromise())).then(() => {
      this.todosSignal.update((todos) => todos.filter((t) => !t.completed));
      this.loadingSignal.set(false);
      this.showSuccess(`Cleared ${completedTodos.length} completed todos`);
    });
  }

  /**
   * Set filter
   */
  setFilter(filter: TodoFilter): void {
    this.filterSignal.set(filter);
  }

  /**
   * Select a todo
   */
  selectTodo(id: number | null): void {
    this.selectedTodoIdSignal.set(id);
  }

  /**
   * Reset error state
   */
  clearError(): void {
    this.errorSignal.set(null);
  }

  /**
   * Reset entire store to initial state
   */
  reset(): void {
    this.todosSignal.set(initialState.todos);
    this.loadingSignal.set(initialState.loading);
    this.errorSignal.set(initialState.error);
    this.filterSignal.set(initialState.filter);
    this.selectedTodoIdSignal.set(initialState.selectedTodoId);
  }

  // ==================== Helper Methods ====================

  private showSuccess(message: string): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
      life: 3000,
    });
  }

  private showError(message: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000,
    });
  }

  private showInfo(message: string): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Info',
      detail: message,
      life: 3000,
    });
  }
}
