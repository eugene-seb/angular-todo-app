import { Todo } from './todo';

export type CreateToodo = Pick<Todo, 'title' | 'description' | 'priority' | 'dueDate'>;
