import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ProductDetailPageComponent } from './product-detail-page.component';
import { ProductFormPageComponent } from './product-form-page.component';
import { ProductListPageComponent } from './product-list-page.component';

const routes: Routes = [
  { path: '', component: ProductListPageComponent },
  { path: 'new', component: ProductFormPageComponent },
  { path: ':id', component: ProductDetailPageComponent },
  { path: ':id/edit', component: ProductFormPageComponent }
];

@NgModule({
  declarations: [
    ProductListPageComponent,
    ProductFormPageComponent,
    ProductDetailPageComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class ProductsModule {}
