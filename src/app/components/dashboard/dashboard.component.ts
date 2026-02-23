import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

// PrimeNG imports
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

import { TodoStoreService } from '../../store/todo-store.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ChartModule,
    ProgressBarModule,
    TagModule,
    ButtonModule,
    TooltipModule,
    ChartModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly todoStore = inject(TodoStoreService);

  // Expose store signals to template
  stats = this.todoStore.stats;
  todosByPriority = this.todoStore.todosByPriority;
  todosDueToday = this.todoStore.todosDueToday;

  // Chart data
  priorityChartData: any;
  priorityChartOptions: any;

  ngOnInit() {
    this.initChart();
  }

  private initChart() {
    this.priorityChartData = {
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          data: [
            this.todosByPriority().high.length,
            this.todosByPriority().medium.length,
            this.todosByPriority().low.length,
          ],
          backgroundColor: ['#EF4444', '#F59E0B', '#10B981'],
          hoverBackgroundColor: ['#DC2626', '#D97706', '#059669'],
        },
      ],
    };

    this.priorityChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
    };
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
        return 'warn';
      case 'urgent':
        return 'danger';
      default:
        return 'info';
    }
  }

  toggleTodo(id: number) {
    this.todoStore.toggleTodo(id);
  }

  clearCompleted() {
    this.todoStore.clearCompleted();
  }

  refreshData() {
    this.todoStore.loadTodos();
    this.initChart(); // Refresh chart data
  }
}
