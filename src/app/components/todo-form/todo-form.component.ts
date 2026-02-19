import { Component, OnInit, Input, Output, EventEmitter, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// PrimeNG imports
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { Todo } from '../../models/todo';
import { CreateTodo } from '../../models/create-todo';

interface PriorityOption {
  label: string;
  value: 'low' | 'medium' | 'high';
  icon: string;
}

@Component({
  selector: 'app-todo-form',
  imports: [
    CommonModule,
    ReactiveFormsModule, // For reactive forms
    DialogModule, // Modal dialog
    InputTextModule, // Text inputs
    TextareaModule, // Textarea for description
    SelectModule, // Priority dropdown
    DatePickerModule, // Date picker
    ButtonModule, // Buttons
    MessageModule, // Validation messages
  ],
  templateUrl: './todo-form.component.html',
  styleUrl: './todo-form.component.scss',
})
export class TodoFormComponent implements OnInit {
  @Input() visible = false;
  @Input() todo: Todo | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<CreateTodo | Todo>();

  todoForm!: FormGroup;

  // Priority options for dropdown
  priorityOptions: PriorityOption[] = [
    { label: 'Low', value: 'low', icon: 'pi pi-arrow-down text-green-500' },
    { label: 'Medium', value: 'medium', icon: 'pi pi-minus text-yellow-500' },
    { label: 'High', value: 'high', icon: 'pi pi-arrow-up text-red-500' },
  ];

  minDate = new Date(); // Today's date

  constructor(private readonly formBuilder: FormBuilder) {}

  ngOnInit() {
    this.initForm();
  }

  /**
   * Initialize the reactive form
   */
  private initForm() {
    this.todoForm = this.formBuilder.group({
      title: [this.todo?.title || '', [Validators.required, Validators.minLength(3)]],
      description: [this.todo?.description || ''],
      priority: [this.todo?.priority || 'medium', Validators.required],
      dueDate: [this.todo?.dueDate || new Date(), Validators.required],
    });
  }

  /**
   * Check if a form field is invalid and touched/dirty
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.todoForm.get(fieldName);
    return !!(field?.invalid && (field?.dirty || field?.touched));
  }

  /**
   * Handle form submission
   */
  onSubmit() {
    if (this.todoForm.valid) {
      const formValue = this.todoForm.value;

      if (this.todo) {
        // update a todo
        this.save.emit({
          id: this.todo.id,
          ...formValue,
        });
      } else {
        // Create a new todo
        this.save.emit(formValue);
      }
    } else {
      Object.keys(this.todoForm.controls).forEach((key) => {
        this.todoForm.get(key)?.markAsTouched();
      });
    }
  }

  /**
   * Close dialog without saving
   */
  onCancel() {
    this.closeDialog();
  }

  /**
   * Handle dialog hide event
   */
  onDialogHide() {
    this.closeDialog();
  }

  /**
   * Close dialog and reset form
   */
  private closeDialog() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
    this.todoForm.reset();
  }
}
