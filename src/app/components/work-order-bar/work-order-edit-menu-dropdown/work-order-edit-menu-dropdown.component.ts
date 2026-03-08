import { Component, ChangeDetectionStrategy, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-work-order-edit-menu-dropdown',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgSelectModule, FormsModule],
  templateUrl: './work-order-edit-menu-dropdown.component.html',
  styleUrl: './work-order-edit-menu-dropdown.component.scss',
})
export class WorkOrderEditMenuDropdownComponent {
  @Output() editClicked = new EventEmitter<void>();
  @Output() deleteClicked = new EventEmitter<void>();
  @Output() menuOpenChange = new EventEmitter<boolean>();

  menuItems = [
    { label: 'Edit', value: 'edit' },
    { label: 'Delete', value: 'delete' },
  ];

  // Sentinel object keeps ng-label-tmp active (no real selection)
  selectedAction: any = {};

  onActionSelected(item: { label: string; value: string } | null): void {
    if (!item) return;
    if (item.value === 'edit') this.editClicked.emit();
    if (item.value === 'delete') this.deleteClicked.emit();
    // Reset so the same item can be selected again
    setTimeout(() => (this.selectedAction = {}));
  }

  onOpen(): void {
    this.menuOpenChange.emit(true);
  }

  onClose(): void {
    this.menuOpenChange.emit(false);
  }
}
