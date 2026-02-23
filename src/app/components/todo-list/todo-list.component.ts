import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import { MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';

import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { CreateTodo } from '../../models/create-todo';
import { Todo } from '../../models/todo';
import { UpdateTodo } from '../../models/update-todo';
import { TodoFilter, TodoStoreService } from '../../store/todo-store.service';
import { TodoFormComponent } from '../todo-form/todo-form.component';
import { TodoItemComponent } from '../todo-item/todo-item.component';
import { ScrollerModule } from 'primeng/scroller';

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
    SelectModule,
    ScrollerModule,
  ],
  providers: [MessageService],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.scss',
})
export class TodoListComponent implements OnInit {
  // Inject store
  private readonly todoStore = inject(TodoStoreService);

  // Expose store signals to template
  todos = this.todoStore.todos;
  filteredTodos = this.todoStore.filteredTodos;
  loading = this.todoStore.loading;
  error = this.todoStore.error;
  stats = this.todoStore.stats;
  hasTodos = this.todoStore.hasTodos;
  hasCompletedTodos = this.todoStore.hasCompletedTodos;

  // Local state
  showForm = false;
  selectedTodo: Todo | null = null;
  selectedFilter: TodoFilter = 'all';
  searchTerm = '';

  // Filter options for dropdown
  filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
  ];

  ngOnInit() {
    // Load todos if store is empty
    if (this.todos().length === 0) {
      this.todoStore.loadTodos();
    }

    globalThis.addEventListener('open-create-form', () => {
      this.openCreateForm();
    });

    globalThis.addEventListener('focus-search', () => {
      setTimeout(() => {
        const searchInput = document.querySelector('input[pInputText]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }, 100);
    });
  }

  /**
   * Handle filter change
   */
  onFilterChange(filter: TodoFilter) {
    this.selectedFilter = filter;
    this.todoStore.setFilter(filter);
  }

  /**
   * Handle search input
   */
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.todoStore.setSearch(term);
  }

  /**
   * Add trackBy function for better performance
   */
  trackById(index: number, todo: Todo): number {
    return todo.id!;
  }

  /**
   * Clear all filters
   */
  clearFilters() {
    this.onFilterChange('all');
    this.searchTerm = '';
    // Also clear search input value
    const searchInput = document.querySelector('input[pInputText]') as HTMLInputElement;
    if (searchInput) {
      searchInput.value = '';
    }
  }

  /**
   * Open create form
   */
  openCreateForm() {
    this.selectedTodo = null;
    this.showForm = true;
  }

  /**
   * Handle todo completion toggle
   */
  onToggleComplete(todo: Todo) {
    this.todoStore.toggleTodo(todo.id!);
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
    this.todoStore.deleteTodo(id);
  }

  /**
   * Handle save todo (create or update)
   */
  onSaveTodo(todoData: CreateTodo | UpdateTodo) {
    if ('id' in todoData) {
      // Update existing todo
      this.todoStore.updateTodo(todoData);
    } else {
      // Create new todo
      this.todoStore.createTodo(todoData);
    }
    this.showForm = false;
  }

  /**
   * Clear completed todos
   */
  clearCompleted() {
    this.todoStore.clearCompleted();
  }
}
