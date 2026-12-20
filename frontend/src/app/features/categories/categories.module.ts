import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CategoryDetailPageComponent } from './category-detail-page.component';
import { CategoryFormPageComponent } from './category-form-page.component';
import { CategoryListPageComponent } from './category-list-page.component';

const routes: Routes = [
  { path: '', component: CategoryListPageComponent },
  { path: 'new', component: CategoryFormPageComponent },
  { path: ':id', component: CategoryDetailPageComponent },
  { path: ':id/edit', component: CategoryFormPageComponent }
];

@NgModule({
  declarations: [
    CategoryListPageComponent,
    CategoryFormPageComponent,
    CategoryDetailPageComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CategoriesModule {}
