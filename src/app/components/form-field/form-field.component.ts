import {
  Component,
  ChangeDetectionStrategy,
  Input,
  ContentChild,
  TemplateRef,
  ElementRef,
  HostListener,
  inject,
} from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { formatStructDisplay } from '../../utils/date.utils';

export type FormFieldType = 'text' | 'dropdown' | 'datepicker';

@Component({
  selector: 'app-form-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NgTemplateOutlet, NgSelectModule, NgbDatepickerModule],
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
})
export class FormFieldComponent {
  private static nextId = 0;
  readonly fieldId = `app-form-field-${++FormFieldComponent.nextId}`;

  @Input({ required: true }) label!: string;
  @Input({ required: true }) control!: FormControl;
  @Input() type: FormFieldType = 'text';
  @Input() placeholder = '';
  @Input() errors: string[] = [];

  // Dropdown-specific
  @Input() items: any[] = [];
  @Input() bindValue = 'value';
  @Input() bindLabel = 'label';

  // Optional custom label template projected from parent (e.g. status badge)
  @ContentChild('labelTemplate') labelTemplate?: TemplateRef<any>;

  // Datepicker state
  showPicker = false;
  private elRef = inject(ElementRef);

  // Closes the datepicker when the user clicks outside this component
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.showPicker = false;
    }
  }

  // Toggles the datepicker open or closed when the date display is clicked
  togglePicker(): void {
    this.showPicker = !this.showPicker;
  }

  // Closes the datepicker automatically after a date is selected
  onDateSelect(): void {
    this.showPicker = false;
  }

  readonly formatStructDisplay = formatStructDisplay;
}
