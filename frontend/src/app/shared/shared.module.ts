import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { StateBannerComponent } from './components/state-banner/state-banner.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';

@NgModule({
  declarations: [
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    StateBannerComponent,
    ConfirmDialogComponent
  ],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent,
    StateBannerComponent,
    ConfirmDialogComponent
  ]
})
export class SharedModule {}
