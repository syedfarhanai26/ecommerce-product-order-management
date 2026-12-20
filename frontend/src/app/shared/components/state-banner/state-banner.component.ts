import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-state-banner',
  template: `
    <div *ngIf="loading" class="state-box state-box--loading" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <span>{{ loadingText }}</span>
    </div>

    <div *ngIf="!loading && errorMessage" class="alert alert--error" role="alert">
      <div class="alert__content">
        <strong>Request Failed</strong>
        <span>{{ errorMessage }}</span>
      </div>
      <button *ngIf="showRetry" type="button" class="btn btn--secondary btn--sm" (click)="retry.emit()">
        Retry
      </button>
    </div>

    <div *ngIf="!loading && successMessage" class="alert alert--success" role="status">
      <div class="alert__content">
        <span>{{ successMessage }}</span>
      </div>
    </div>

    <div *ngIf="!loading && !errorMessage && empty" class="state-box state-box--empty">
      <p class="state-box__title">{{ emptyTitle }}</p>
      <p class="state-box__message">{{ emptyMessage }}</p>
      <ng-content select="[empty-action]"></ng-content>
    </div>
  `
})
export class StateBannerComponent {
  @Input() loading = false;
  @Input() loadingText = 'Loading records...';
  @Input() errorMessage = '';
  @Input() successMessage = '';
  @Input() empty = false;
  @Input() emptyTitle = 'No records found';
  @Input() emptyMessage = 'Try adjusting your filters or creating a new record.';
  @Input() showRetry = true;
  @Output() retry = new EventEmitter<void>();
}
