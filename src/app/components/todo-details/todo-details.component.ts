import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

// PrimeNG imports
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { TimelineModule } from 'primeng/timeline';
import { TooltipModule } from 'primeng/tooltip';

import { TodoService } from '../../services/todo.service';
import { Todo } from '../../models/todo';

@Component({
  selector: 'app-todo-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    TagModule,
    ButtonModule,
    DividerModule,
    ProgressSpinnerModule,
    MessageModule,
    TimelineModule,
    TooltipModule
  ],
  templateUrl: './todo-details.component.html',
  styleUrl: './todo-details.component.scss',
})
export class TodoDetailsComponent implements OnInit {
  // State
  todo = signal<Todo | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Timeline events
  timelineEvents = signal<any[]>([]);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private todoService: TodoService
  ) {}

  ngOnInit() {
    // Get the todo ID from the route
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTodo(+id);
    } else {
      this.error.set('No todo ID provided');
      this.loading.set(false);
    }
  }

  /**
   * Load todo details
   */
  loadTodo(id: number) {
    this.loading.set(true);
    this.error.set(null);

    this.todoService.getTodo(id).subscribe({
      next: (todo) => {
        this.todo.set(todo);
        this.loading.set(false);
        this.generateTimeline(todo);
      },
      error: (err) => {
        this.error.set('Todo not found');
        this.loading.set(false);
      }
    });
  }

  /**
   * Generate timeline events based on todo data
   */
  generateTimeline(todo: Todo) {
    const events = [
      {
        icon: 'pi pi-plus-circle text-green-500',
        text: 'Todo created',
        date: todo.createAt
      }
    ];

    if (todo.completed) {
      events.push({
        icon: 'pi pi-check-circle text-green-500',
        text: 'Todo completed',
        date: new Date() // In real app, you'd have a completedAt field
      });
    }

    this.timelineEvents.set(events);
  }

  /**
   * Get tag severity based on priority
   */
  getPrioritySeverity(priority: string): 'success' | 'info' | 'warn' | 'danger' {
    switch ((priority || '').toLowerCase()) {
      case 'low':
        return 'success';
      case 'medium':
        return 'info';
      case 'high':
        return 'warn'; // was 'warning'
      case 'urgent':
        return 'danger';
      default:
        return 'info';
    }
  }

  /**
   * Check if todo is overdue
   */
  isOverdue(): boolean {
    const todo = this.todo();
    return todo ? !todo.completed && new Date(todo.dueDate) < new Date() : false;
  }

  /**
   * Toggle todo completion
   */
  toggleComplete() {
    const todo = this.todo();
    if (todo) {
      this.todoService.toggleTodo(todo).subscribe({
        next: (updatedTodo) => {
          this.todo.set(updatedTodo);
          this.generateTimeline(updatedTodo);
          // Show success message (you could add toast here)
        },
        error: (err) => {
          // Handle error
        }
      });
    }
  }

  /**
   * Navigate to edit form
   */
  onEdit() {
    const todo = this.todo();
    if (todo) {
      // Navigate to edit with state
      this.router.navigate(['/todos'], { 
        queryParams: { edit: todo.id }
      });
    }
  }

  /**
   * Share todo (mock function)
   */
  shareTodo() {
    const todo = this.todo();
    if (todo) {
      // In a real app, you might open a share dialog
      alert(`Sharing: ${todo.title}`);
    }
  }

  /**
   * Set reminder (mock function)
   */
  setReminder() {
    alert('Reminder feature coming soon!');
  }

  /**
   * Confirm and delete todo
   */
  confirmDelete() {
    const todo = this.todo();
    if (todo && confirm('Are you sure you want to delete this todo?')) {
      this.todoService.deleteTodo(todo.id!).subscribe({
        next: () => {
          this.router.navigate(['/todos']);
        },
        error: (err) => {
          // Handle error
        }
      });
    }
  }
}