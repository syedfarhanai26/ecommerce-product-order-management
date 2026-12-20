import { Component, Input } from '@angular/core';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

@Component({
  selector: 'app-status-badge',
  template: `
    <span class="badge" [ngClass]="'badge--' + tone">
      <span class="badge__dot"></span>
      {{ label }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input({ required: true }) label = '';
  @Input() tone: BadgeTone = 'neutral';
}

export function getOrderStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'CONFIRMED':
    case 'DELIVERED':
      return 'success';
    case 'PENDING':
      return 'warning';
    case 'PROCESSING':
    case 'SHIPPED':
      return 'info';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'neutral';
  }
}
