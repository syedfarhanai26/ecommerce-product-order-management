import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { OrderCreatePageComponent } from './order-create-page.component';
import { OrderDetailPageComponent } from './order-detail-page.component';
import { OrderListPageComponent } from './order-list-page.component';

const routes: Routes = [
  { path: '', component: OrderListPageComponent },
  { path: 'new', component: OrderCreatePageComponent },
  { path: ':id', component: OrderDetailPageComponent }
];

@NgModule({
  declarations: [
    OrderListPageComponent,
    OrderCreatePageComponent,
    OrderDetailPageComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class OrdersModule {}
