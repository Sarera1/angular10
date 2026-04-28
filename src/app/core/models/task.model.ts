import { TaskStatus } from './status.enum';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  assignee: string;
  status: TaskStatus;
}
