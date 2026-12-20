import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-category-detail-page',
  templateUrl: './category-detail-page.component.html'
})
export class CategoryDetailPageComponent implements OnInit {
  category: Category | null = null;
  linkedProducts: Product[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly categoryService: CategoryService,
    private readonly productService: ProductService
  ) {}

  ngOnInit(): void {
    const categoryId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetails(categoryId);
  }

  loadDetails(categoryId: number): void {
    this.loading = true;
    this.errorMessage = '';
    forkJoin({
      category: this.categoryService.getById(categoryId),
      products: this.productService.getAll()
    }).subscribe({
      next: ({ category, products }) => {
        this.category = category;
        this.linkedProducts = products.filter((p) => p.categoryId === categoryId);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }
}
