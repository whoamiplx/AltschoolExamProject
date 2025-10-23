export interface Todo {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

export interface AddTodoFormValues {
  title: string;
  completed: boolean;
}

export interface EditTodoFormValues {
  title: string;
  completed: boolean;
}

export type FilterStatus = 'all' | 'completed' | 'incomplete';
export type Theme = 'light' | 'dark';