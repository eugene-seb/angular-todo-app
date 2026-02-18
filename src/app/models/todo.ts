/**
 * Define the structure of a TodoItem.
 */
export interface Todo {
    id?: number;
    title: string;
    description?: string;
    completed:boolean;
    priority: 'low' | 'medium' | 'high';
    dueDate: Date | string;
    createAt: Date | string;
}

