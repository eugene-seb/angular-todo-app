import { Todo } from './todo';

export type UpdateTodo = Partial<Omit<Todo, 'id'>> & { id: number };
