import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AppState } from '../../store/app.state';
import * as TaskActions from '../../store/task/task.actions';
import * as TaskSelectors from '../../store/task/task.selectors';
import { Task } from '../../core/models/task.model';
import { TaskStatus } from '../../core/models/status.enum';
import { TaskFormValidator } from '../../shared/validators/task-form.validator';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss'],
  standalone: false
})
export class TaskFormComponent implements OnInit, OnDestroy {
  destroy$ = new Subject<void>();
  selectedTask$!: Observable<Task | null>;
  taskForm!: FormGroup;
  editMode = false;
  readonly taskStatusOptions = Object.values(TaskStatus);

  constructor(
    private store: Store<AppState>,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TaskFormComponent>
  ) {}

  ngOnInit(): void {
    this.selectedTask$ = this.store.select(TaskSelectors.selectSelectedTask);

    this.taskForm = this.fb.group({
      id: [''],
      title: ['', Validators.required],
      description: ['', TaskFormValidator.forbiddenWordsValidator(['React', 'Vue'])],
      dueDate: ['', [Validators.required, TaskFormValidator.dateValidator]],
      assignee: ['', Validators.required],
      status: [TaskStatus.TODO, Validators.required]
    });

    this.selectedTask$.pipe(takeUntil(this.destroy$)).subscribe(task => {
      if (task) {
        this.taskForm.patchValue(task);
        this.editMode = true;
      } else {
        this.taskForm.reset({ status: TaskStatus.TODO });
        this.editMode = false;
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      if (this.editMode) {
        this.store.dispatch(TaskActions.updateTask({ task: { ...this.taskForm.value } }));
      } else {
        const newTask: Task = {
          ...this.taskForm.value,
          id: crypto.randomUUID()
        };
        this.store.dispatch(TaskActions.createTask({ task: newTask }));
      }
      this.store.dispatch(TaskActions.selectTask({ id: null }));
      this.dialogRef.close();
    }
  }

  ngOnDestroy(): void {
    this.store.dispatch(TaskActions.selectTask({ id: null }));
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected readonly TaskStatus = TaskStatus;
}
