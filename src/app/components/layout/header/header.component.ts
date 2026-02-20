import { Component, EventEmitter, inject, Output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { ToolbarModule } from 'primeng/toolbar';
import { RouterModule } from '@angular/router';
import { TodoStoreService } from '../../../store/todo-store.service';

@Component({
  selector: 'app-header',
  imports: [RouterModule, ToolbarModule, BadgeModule, ButtonModule, MenuModule, AvatarModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly todoStore = inject(TodoStoreService);

  @Output() filterChange = new EventEmitter<'all' | 'active' | 'completed'>();
  stats = this.todoStore.stats;
  currentFilter = this.todoStore.filter;

  menuItems: MenuItem[] = [
    { label: 'Profile', icon: 'pi pi-user', command: () => this.onProfileClick() },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => this.onSettingsClick(),
    },
    {
      separator: true,
    },
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => this.onLogout(),
    },
  ];

  onFilterChange(filter: 'all' | 'active' | 'completed') {
    this.todoStore.setFilter(filter);
  }

  /**
   * Open todo form dialog
   */
  onAddTodo() {
    console.log('Add todo clicked');
    // Open todo form dialog
  }

  onProfileClick() {
    console.log('Profile clicked');
  }

  onSettingsClick() {
    console.log('Settings clicked');
  }

  onLogout() {
    console.log('Logout clicked');
  }
}
