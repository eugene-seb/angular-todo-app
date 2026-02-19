import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// PrimeNG imports
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ConfirmationService } from 'primeng/api';

import { Todo } from '../../models/todo';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-todo-item',
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    CardModule, // PrimeNG card for todo display
    ButtonModule, // Action buttons
    CheckboxModule, // Completion checkbox
    TagModule, // Priority tag
    TooltipModule, // Tooltips for hints
    ConfirmPopupModule, // Delete confirmation
  ],
  providers: [ConfirmationService],
  templateUrl: './todo-item.component.html',
  styleUrl: './todo-item.component.scss',
})
export class TodoItemComponent {
  @Input({ required: true }) todo!: Todo;
  @Output() toggleComplete = new EventEmitter<Todo>();
  @Output() edit = new EventEmitter<Todo>();
  @Output() delete = new EventEmitter<number>();

  constructor(private readonly confirmationService: ConfirmationService) {}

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
    return !this.todo.completed && new Date(this.todo.dueDate) < new Date();
  }

  /**
   * Handle toggle complete
   */
  onToggleComplete() {
    this.toggleComplete.emit(this.todo);
  }

  /**
   * Handle edit
   */
  onEdit() {
    this.edit.emit(this.todo);
  }

  /**
   * Confirm delete with popup
   */
  confirmDelete(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to delete this todo?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.delete.emit(this.todo.id);
      },
    });
  }
}
