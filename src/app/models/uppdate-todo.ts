import { Todo } from './todo';

export type UpdateTodo = Partial<Todo> & { id: number };
