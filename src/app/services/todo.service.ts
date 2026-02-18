import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { Todo } from '../models/todo';
import { CreateTodo } from '../models/create-todo';
import { UpdateTodo } from '../models/uppdate-todo';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly url = 'http://localhost:3000/todos';

  constructor(private readonly http: HttpClient) {}

  /**
   * Create a todo
   */
  createTodo(todo: CreateTodo) {
    const newTodo = {
      ...todo,
      completed: false,
      createAt: new Date().toISOString(),
      dueDate: todo.dueDate instanceof Date ? todo.dueDate.toISOString() : todo.dueDate,
    };

    return this.http.post<Todo>(this.url, newTodo).pipe(
      map((todo) => ({
        ...todo,
        dueDate: new Date(todo.dueDate),
        createAt: new Date(todo.createAt),
      })),
      catchError(this.handleError),
    );
  }

  /**
   * Get All the todos
   */
  getTodos(): Observable<Todo[]> {
    console.log('Fetching all todos from API...');

    return this.http.get<Todo[]>(this.url).pipe(
      map((todos) =>
        todos.map((todo) => ({
          ...todo,
          dueDate: new Date(todo.dueDate),
          createAt: new Date(todo.createAt),
        })),
      ),
      catchError(this.handleError),
    );
  }

  /**
   *
   * @param id Get a Todo by it's ID
   * @returns
   */
  getTodo(id: number): Observable<Todo> {
    return this.http.get<Todo>(`${this.url}/${id}`).pipe(
      map((todo) => ({
        ...todo,
        dueDate: new Date(todo.dueDate),
        createAt: new Date(todo.createAt),
      })),
      catchError(this.handleError),
    );
  }

  /**
   * Update Todo
   * @param updateTodo
   * @returns
   */
  updateTodo(updateTodo: UpdateTodo) {
    const { id, ...updates } = updateTodo;

    const apiUpdates = { ...updates };
    if (updates.dueDate instanceof Date) {
      apiUpdates.dueDate = updates.dueDate.toISOString();
    }

    return this.http.patch<Todo>(`${this.url}/${id}`, apiUpdates).pipe(
      map((todo) => ({
        ...todo,
        dueDate: new Date(todo.dueDate),
        createAt: new Date(todo.createAt),
      })),
      catchError(this.handleError),
    );
  }

  /**
   * Delete a Todo.
   * @param id
   * @returns
   */
  deleteTodo(id: number) {
    return this.http.delete(`${this.url}/${id}`).pipe(catchError(this.handleError));
  }

  /**
   *
   * @param todo Toggle Todo completion status
   * @returns
   */
  toggleTodo(todo: Todo): Observable<Todo> {
    return this.updateTodo({
      id: todo.id!,
      completed: !todo.completed,
    });
  }

  /**
   * Error handler for HTTP request
   * @param error
   */
  private handleError(error: any): Observable<never> {
    console.error('An error occurred:', error);

    let errorMessage = 'An error occured';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error: ${error.status} - ${error.message}`;
    }

    return throwError(() => new Error(errorMessage));
  }
}
