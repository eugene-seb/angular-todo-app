import { Todo } from './todo';

export type CreateTodo = Pick<Todo, 'title' | 'description' | 'priority' | 'dueDate'>;
