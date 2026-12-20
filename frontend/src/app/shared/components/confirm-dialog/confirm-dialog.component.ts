import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div *ngIf="open" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-card__header">
          <h2 class="modal-card__title">{{ title }}</h2>
        </div>
        <div class="modal-card__body">
          <p class="modal-card__message">{{ message }}</p>
          <div *ngIf="showRemarks" class="form-field mt-3">
            <label for="dialog-remarks" class="form-label">{{ remarksLabel }}</label>
            <textarea
              id="dialog-remarks"
              rows="2"
              class="form-control"
              [(ngModel)]="remarksValue"
              [placeholder]="remarksPlaceholder"
            ></textarea>
          </div>
        </div>
        <div class="modal-card__footer">
          <button type="button" class="btn btn--secondary" [disabled]="busy" (click)="onCancel()">
            {{ cancelLabel }}
          </button>
          <button
            type="button"
            class="btn"
            [ngClass]="danger ? 'btn--danger' : 'btn--primary'"
            [disabled]="busy"
            (click)="onConfirm()"
          >
            {{ busy ? 'Processing...' : confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent implements OnChanges {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to continue?';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() danger = false;
  @Input() busy = false;
  @Input() showRemarks = false;
  @Input() remarksLabel = 'Remarks (optional)';
  @Input() remarksPlaceholder = 'Enter reason or staff note...';

  @Output() confirmed = new EventEmitter<string>();
  @Output() cancelled = new EventEmitter<void>();

  remarksValue = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && !this.open) {
      this.remarksValue = '';
    }
  }

  onConfirm(): void {
    const value = this.remarksValue;
    this.remarksValue = '';
    this.confirmed.emit(value);
  }

  onCancel(): void {
    this.remarksValue = '';
    this.cancelled.emit();
  }
}
