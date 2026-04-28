import { createReducer, on } from '@ngrx/store';
import { initialState, taskAdapter } from './task.state';
import * as TaskActions from './task.actions';

export const taskReducer = createReducer(
  initialState,

  // Load
  on(TaskActions.loadTasks, (state) => ({ ...state, loading: true, error: null })),
  on(TaskActions.loadTaskSuccess, (state, { tasks }) =>
    taskAdapter.setAll(tasks, { ...state, loading: false, error: null })
  ),
  on(TaskActions.loadTasksFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Create
  on(TaskActions.createTask, (state) => ({ ...state, loading: true })),
  on(TaskActions.createTaskSuccess, (state, { task }) =>
    taskAdapter.addOne(task, { ...state, loading: false })
  ),
  on(TaskActions.createTaskFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Update
  on(TaskActions.updateTask, (state) => ({ ...state, loading: true })),
  on(TaskActions.updateTaskSuccess, (state, { task }) =>
    taskAdapter.updateOne({ id: task.id, changes: task }, { ...state, loading: false })
  ),
  on(TaskActions.updateTaskFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Patch
  on(TaskActions.patchTask, (state) => ({ ...state, loading: true })),
  on(TaskActions.patchTaskSuccess, (state, { task }) =>
    taskAdapter.updateOne({ id: task.id, changes: task }, { ...state, loading: false })
  ),
  on(TaskActions.patchTaskFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Delete
  on(TaskActions.deleteTask, (state) => ({ ...state, loading: true })),
  on(TaskActions.deleteTaskSuccess, (state, { id }) =>
    taskAdapter.removeOne(id, { ...state, loading: false })
  ),
  on(TaskActions.deleteTaskFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // Select
  on(TaskActions.selectTask, (state, { id }) => ({ ...state, selectedTaskId: id })),

  // Filter
  on(TaskActions.setFilterStatus, (state, { status }) => ({ ...state, filterStatus: status })),

  // Clear error
  on(TaskActions.clearTaskError, (state) => ({ ...state, error: null }))
);
