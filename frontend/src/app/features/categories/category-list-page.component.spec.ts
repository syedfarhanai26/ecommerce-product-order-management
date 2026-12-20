import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { CategoryService } from '../../core/services/category.service';
import { SharedModule } from '../../shared/shared.module';
import { CategoryListPageComponent } from './category-list-page.component';

describe('CategoryListPageComponent', () => {
  let component: CategoryListPageComponent;
  let fixture: ComponentFixture<CategoryListPageComponent>;
  let categoryServiceSpy: jasmine.SpyObj<CategoryService>;

  beforeEach(async () => {
    categoryServiceSpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['getAll', 'delete']);
    categoryServiceSpy.getAll.and.returnValue(
      of([
        { categoryId: 1, categoryName: 'Peripherals', description: 'Mice and keyboards', active: true },
        { categoryId: 2, categoryName: 'Legacy', description: 'Old stock', active: false }
      ])
    );

    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      declarations: [CategoryListPageComponent],
      providers: [
        AppConfigService,
        { provide: CategoryService, useValue: categoryServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should filter categories by search term and status', () => {
    expect(component.filteredCategories.length).toBe(2);
    component.statusFilter = 'ACTIVE';
    expect(component.filteredCategories.length).toBe(1);
    component.searchTerm = 'peri';
    expect(component.filteredCategories[0].categoryName).toBe('Peripherals');
  });

  it('should show error banner without rendering empty-state box when loading fails', () => {
    categoryServiceSpy.getAll.and.returnValue(throwError(() => new Error('Backend offline')));
    component.categories = [];
    component.loadCategories();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Backend offline');
    expect(text).not.toContain('No matching categories');
  });
});
