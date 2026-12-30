import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  template: `
    <div class="stat-card" [ngClass]="'stat-card--' + tone">
      <span class="stat-card__label">{{ label }}</span>
      <strong class="stat-card__value">{{ value }}</strong>
      <span *ngIf="hint" class="stat-card__hint">{{ hint }}</span>
    </div>
  `
})
export class StatCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value: string | number = 0;
  @Input() hint = '';
  @Input() tone: 'default' | 'accent' | 'warning' | 'success' = 'default';
}
