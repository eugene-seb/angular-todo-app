# TodoMaster 📝

A modern, feature-rich Todo application built with Angular 20, PrimeNG 20, and Tailwind CSS. This application demonstrates best practices in Angular development with a focus on user experience, performance, and maintainability.

## ✨ Features

- **Modern Angular 20**: Standalone components, signals, new control flow syntax
- **Beautiful UI**: PrimeNG 20 components with Tailwind CSS customization
- **State Management**: Signal-based store with computed properties
- **Real-time Updates**: Live statistics and filtering
- **Offline Support**: IndexedDB for offline data persistence
- **Dark Mode**: System-aware theme with manual toggle
- **Keyboard Shortcuts**: Power-user shortcuts for common actions
- **Responsive Design**: Mobile-first approach with PrimeNG components
- **Data Visualization**: Charts and statistics dashboard
- **Search & Filter**: Advanced filtering and search capabilities
- **Batch Operations**: Clear completed todos in bulk
- **Notifications**: Toast notifications for user feedback
- **Accessibility**: ARIA labels and keyboard navigation

## 🛠️ Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Angular | 20 | Frontend framework |
| PrimeNG | 20 | UI component library |
| Tailwind CSS | Latest | Utility-first styling |
| PrimeIcons | Latest | Icon set |
| RxJS | Latest | Reactive programming |
| IndexedDB | - | Offline storage |
| TypeScript | Latest | Type-safe JavaScript |

## 📋 Prerequisites

- Node.js 18+
- npm 9+
- Angular CLI 20

## 🚀 Getting Started

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Install JSON Server (for development)**
   ```bash
   npm install -g json-server
   # or use the dev dependency already in package.json
   ```

### Development Server

1. **Start the JSON Server (mock API)**
   ```bash
   npm run server
   ```
   The API will be available at `http://localhost:3000/todos`

2. **Start the Angular development server**
   ```bash
   npm start
   # or
   ng serve
   ```
   Navigate to `http://localhost:4200`

### Building for Production

```bash
npm run build
# or
ng build --prod
```
The build artifacts will be stored in the `dist/` directory.

## 📁 Project Structure

```
src/
├── app/
│   ├── components/           # Reusable components
│   │   ├── layout/           # Layout components (header)
│   │   ├── todo-list/        # Main todo list
│   │   ├── todo-item/        # Individual todo item
│   │   ├── todo-form/        # Create/edit todo form
│   │   ├── todo-details/     # Todo detail view
│   │   ├── dashboard/        # Statistics dashboard
│   │   ├── about/            # About page
│   │   ├── not-found/        # 404 page
│   │   └── skeleton-loader/  # Loading skeletons
│   ├── services/             # API and utility services
│   │   ├── todo.service.ts   # Todo API service
│   │   ├── theme.service.ts  # Dark mode service
│   │   ├── sync.service.ts   # Offline sync service
│   │   ├── analytics.service.ts # Usage tracking
│   │   └── keyboard-shortcuts.service.ts # Shortcut handling
│   ├── store/                 # Signal-based state management
│   │   └── todo-store.service.ts
│   ├── models/                # TypeScript interfaces
│   │   └── todo.ts
│   ├── interceptors/          # HTTP interceptors
│   │   ├── auth.interceptor.ts
│   │   └── cache.interceptor.ts
│   ├── app.config.ts          # App configuration
│   ├── app.routes.ts          # Routing configuration
│   └── app.component.ts       # Root component
├── environments/              # Environment configs
│   ├── environment.ts
│   └── environment.prod.ts
├── index.html                 # Main HTML entry
├── main.ts                    # Main entry point
└── styles.css                 # Global styles with Tailwind
```

## 🎯 Key Features in Detail

### State Management with Signals
```typescript
// Centralized store with computed properties
readonly stats = computed(() => {
  const todos = this.todosSignal();
  return {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
    completionRate: todos.length ? (completed / todos.length) * 100 : 0
  };
});
```

### Offline Support
- IndexedDB stores todos locally when offline
- Automatic sync when connection is restored
- Queue-based sync for offline changes

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `C` | Create new todo |
| `/` | Focus search |
| `G + H` | Go to home |
| `G + A` | Go to about |
| `F + A` | Show all todos |
| `F + C` | Show completed |
| `F + P` | Show pending |
| `?` | Show help |
| `ESC` | Clear selection |

### Dark Mode
- System preference detection
- Manual toggle with persistence
- Smooth transitions
- Tailwind dark mode classes

### Dashboard
- Task statistics (total, active, completed)
- Priority distribution chart
- Due today tasks
- Completion rate progress bar
- Quick actions panel

## 🧪 Running Tests

```bash
# Unit tests
ng test

# End-to-end tests
ng e2e
```

## 📦 Build & Deployment

### Development Build
```bash
npm run build -- --configuration development
```

### Production Build
```bash
npm run build -- --configuration production
```

### Deploy to Static Hosting
The built application can be deployed to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- Firebase Hosting
- AWS S3

## 🔧 Configuration

### Environment Variables
Update `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  version: '1.0.0',
  cacheTimeout: 300000 // 5 minutes
};
```

### API Mock Server
The included `db.json` provides mock data structure:
```json
{
  "todos": [
    {
      "id": 1,
      "title": "Example Todo",
      "description": "Description here",
      "completed": false,
      "priority": "high",
      "dueDate": "2026-03-01T00:00:00.000Z",
      "createdAt": "2026-02-17T10:00:00.000Z"
    }
  ]
}
```

## 📱 Progressive Web App (Optional)

Add PWA support:
```bash
ng add @angular/pwa
```

This enables:
- Offline capability
- Installable app
- Push notifications
- Background sync

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Angular Documentation](https://angular.dev)
- [PrimeNG Documentation](https://primeng.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [RxJS Documentation](https://rxjs.dev)

---

**Built with ❤️ using Angular 20, PrimeNG, and Tailwind CSS**
