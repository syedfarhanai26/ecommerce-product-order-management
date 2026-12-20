import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomerDetailPageComponent } from './customer-detail-page.component';
import { CustomerFormPageComponent } from './customer-form-page.component';
import { CustomerListPageComponent } from './customer-list-page.component';

const routes: Routes = [
  { path: '', component: CustomerListPageComponent },
  { path: 'new', component: CustomerFormPageComponent },
  { path: ':id', component: CustomerDetailPageComponent },
  { path: ':id/edit', component: CustomerFormPageComponent }
];

@NgModule({
  declarations: [
    CustomerListPageComponent,
    CustomerFormPageComponent,
    CustomerDetailPageComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CustomersModule {}
