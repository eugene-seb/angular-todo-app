import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

// PrimeNG imports
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { TodoService } from '../../services/todo.service';
import { Todo } from '../../models/todo';
import { CreateTodo } from '../../models/create-todo';
import { TodoItemComponent } from '../todo-item/todo-item.component';
import { TodoFormComponent } from '../todo-form/todo-form.component';
import { UpdateTodo } from '../../models/update-todo';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-todo-list',
  imports: [
    CommonModule,
    ProgressSpinnerModule,
    MessageModule,
    ToastModule,
    TodoItemComponent,
    TodoFormComponent,
    ButtonModule,
  ],
  providers: [MessageService],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.scss',
})
export class TodoListComponent implements OnInit {
  // State using signals
  todos = signal<Todo[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // UI state
  showForm = false;
  selectedTodo: Todo | null = null;

  filter: 'all' | 'active' | 'completed' = 'all';
  filteredTodos = signal<Todo[]>([]);

  constructor(
    private readonly todoService: TodoService,
    private readonly messageService: MessageService,
  ) {}

  ngOnInit() {
    this.loadTodos();
  }

  /**
   * Load all todos
   */
  loadTodos() {
    this.loading.set(true);
    this.error.set(null);

    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todos.set(todos);
        this.filterTodos();
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
        this.showError('Failed to load todos');
      },
    });
  }

  /**
   * Handle todo completion toggle
   */
  onToggleComplete(todo: Todo) {
    this.todoService.toggleTodo(todo).subscribe({
      next: (updatedTodo) => {
        // Update the todo in the list
        this.todos.update((todos) => todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)));
        this.filterTodos();
        this.showSuccess('Todo updated');
      },
      error: (err) => this.showError('Failed to update todo'),
    });
  }

  /**
   * Open edit form
   */
  onEditTodo(todo: Todo) {
    this.selectedTodo = todo;
    this.showForm = true;
  }

  /**
   * Handle delete todo
   */
  onDeleteTodo(id: number) {
    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.todos.update((todos) => todos.filter((t) => t.id !== id));
        this.showSuccess('Todo deleted');
      },
      error: (err) => this.showError('Failed to delete todo'),
    });
  }

  /**
   * Handle save todo (create or update)
   */
  onSaveTodo(todoData: CreateTodo | Todo) {
    if ('id' in todoData) {
      // Update existing todo
      this.todoService.updateTodo(todoData as UpdateTodo).subscribe({
        next: (updatedTodo) => {
          this.todos.update((todos) =>
            todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)),
          );
          this.filterTodos();
          this.showSuccess('Todo updated');
          this.resetForm();
        },
        error: (err) => this.showError('Failed to update todo'),
      });
    } else {
      // Create new todo
      this.todoService.createTodo(todoData as CreateTodo).subscribe({
        next: (newTodo) => {
          this.todos.update((todos) => [...todos, newTodo]);
          this.showSuccess('Todo created');
          this.resetForm();
        },
        error: (err) => this.showError('Failed to create todo'),
      });
    }
  }

  /**
   * Filter todos
   */
  filterTodos() {
    const allTodos = this.todos();

    switch (this.filter) {
      case 'active':
        this.filteredTodos.set(allTodos.filter((t) => !t.completed));
        break;
      case 'completed':
        this.filteredTodos.set(allTodos.filter((t) => t.completed));
        break;
      default:
        this.filteredTodos.set(allTodos);
    }
  }

  /**
   * Method to change the filter target
   * @param filter
   */
  changeFilter(filter: 'all' | 'active' | 'completed') {
    this.filter = filter;
    this.filterTodos();
  }

  /**
   * Reset form state
   */
  private resetForm() {
    this.showForm = false;
    this.selectedTodo = null;
  }

  /**
   * Show success message
   */
  private showSuccess(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: message,
      life: 3000,
    });
  }

  /**
   * Show error message
   */
  private showError(message: string) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 5000,
    });
  }
}
