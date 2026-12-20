export interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
  active: boolean;
  productCount?: number;
}

export interface CategoryPayload {
  categoryName: string;
  description: string;
  active: boolean;
}

export interface CategoryDto {
  categoryId?: number;
  id?: number;
  categoryName?: string;
  name?: string;
  description?: string | null;
  active?: boolean;
  productCount?: number;
}

export function mapCategoryFromDto(dto: CategoryDto): Category {
  return {
    categoryId: dto.categoryId ?? dto.id ?? 0,
    categoryName: dto.categoryName ?? dto.name ?? '',
    description: dto.description ?? '',
    active: dto.active ?? true,
    productCount: dto.productCount
  };
}
