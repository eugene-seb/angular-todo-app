import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/layout/header/header.component';
import { TodoListComponent } from './components/todo-list/todo-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, TodoListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  title = 'angular-todo-app';

  onFilterChange(filter: 'all' | 'active' | 'completed') {
    // This will be handled by the todo-list component via a service
    // For now, we can use a shared service or state management
  }
}
