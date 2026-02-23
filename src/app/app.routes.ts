import { Routes } from '@angular/router';
import { TodoListComponent } from './components/todo-list/todo-list.component';
import { TodoDetailsComponent } from './components/todo-details/todo-details.component';
import { AboutComponent } from './components/about/about.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/todos',
    pathMatch: 'full',
  },
  {
    path: 'todos',
    component: TodoListComponent,
    title: 'Todo List', // Browser tab title
  },
  {
    path: 'todos/:id',
    component: TodoDetailsComponent,
    title: 'Todo Details',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Dashboard',
  },
  {
    path: 'about',
    component: AboutComponent,
    title: 'About',
  },
  {
    path: '**', // Wildcard route for 404
    component: NotFoundComponent,
    title: 'Page Not Found',
  },
];
