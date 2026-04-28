import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatSelectChange } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import * as TaskActions from '../../store/task/task.actions';
import { Task } from '../../core/models/task.model';
import { TaskStatus } from '../../core/models/status.enum';

@Component({
  selector: 'app-task-item',
  templateUrl: './task-item.component.html',
  styleUrls: ['./task-item.component.scss'],
  standalone: false
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Output() taskEdited = new EventEmitter<void>();

  readonly taskStatusOptions = Object.values(TaskStatus);

  constructor(private store: Store<AppState>) {}

  deleteTask(id: string): void {
    this.store.dispatch(TaskActions.deleteTask({ id }));
  }

  editTask(): void {
    const id = this.task.id;
    this.store.dispatch(TaskActions.selectTask({ id }));
    this.taskEdited.emit();
  }

  updateStatus(event: MatSelectChange): void {
    const selectedValue = event.value;
    const id = this.task.id;
    this.store.dispatch(TaskActions.patchTask({ id, changes: { status: selectedValue } }));
  }

  protected readonly TaskStatus = TaskStatus;
}
