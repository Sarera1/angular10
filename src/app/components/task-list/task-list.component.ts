import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, startWith, takeUntil } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { Store } from '@ngrx/store';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectChange } from '@angular/material/select';
import { AppState } from '../../store/app.state';
import * as TaskActions from '../../store/task/task.actions';
import * as TaskSelectors from '../../store/task/task.selectors';
import { Task } from '../../core/models/task.model';
import { TaskStatus } from '../../core/models/status.enum';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss'],
  standalone: false
})
export class TaskListComponent implements OnInit, OnDestroy {
  myTasks$!: Observable<Task[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  hasLoading = false;
  filterControl = new FormControl<string | null>('');
  destroy$ = new Subject<void>();
  readonly taskStatusOptions = Object.values(TaskStatus);

  constructor(
    private store: Store<AppState>,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.store.dispatch(TaskActions.loadTasks({}));
    this.loading$ = this.store.select(TaskSelectors.selectTaskLoading);
    this.error$ = this.store.select(TaskSelectors.selectTaskError);

    this.myTasks$ = combineLatest([
      this.store.select(TaskSelectors.selectFilteredTasks),
      this.filterControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      )
    ]).pipe(
      map(([tasks, filter]) =>
        tasks.filter(task =>
          task.title.toLowerCase().includes((filter ?? '').toLowerCase()) ||
          task.description?.toLowerCase().includes((filter ?? '').toLowerCase()) ||
          task.assignee.toLowerCase().includes((filter ?? '').toLowerCase())
        )
      )
    );

    this.error$.pipe(takeUntil(this.destroy$)).subscribe(error => {
      if (error) {
        this.snackBar.open(error, 'Закрити', { duration: 4000, panelClass: ['error-snackbar'] });
      }
    });

    this.loading$.pipe(takeUntil(this.destroy$)).subscribe(loading => {
      this.hasLoading = loading;
    });
  }

  openDialog(): void {
    this.dialog.open(TaskFormComponent, { width: '500px' });
  }

  editTask(): void {
    this.openDialog();
  }

  onSelected(event: MatSelectChange): void {
    this.store.dispatch(TaskActions.setFilterStatus({ status: event.value }));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
