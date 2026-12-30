export interface Product {
  productId: number;
  productName: string;
  sku: string;
  categoryId: number;
  categoryName?: string;
  unitPrice: number;
  stockQuantity: number;
  active: boolean;
}

export interface ProductPayload {
  productName: string;
  sku: string;
  categoryId: number;
  unitPrice: number;
  stockQuantity: number;
  active: boolean;
}

export interface ProductDto {
  productId?: number;
  id?: number;
  productName?: string;
  name?: string;
  sku?: string;
  SKU?: string;
  categoryId?: number;
  category?: {
    categoryId?: number;
    categoryName?: string;
  };
  categoryName?: string;
  unitPrice?: number;
  stockQuantity?: number;
  active?: boolean;
}

export function mapProductFromDto(dto: ProductDto): Product {
  return {
    productId: dto.productId ?? dto.id ?? 0,
    productName: dto.productName ?? dto.name ?? '',
    sku: dto.sku ?? dto.SKU ?? '',
    categoryId: dto.categoryId ?? dto.category?.categoryId ?? 0,
    categoryName: dto.categoryName ?? dto.category?.categoryName,
    unitPrice: Number(dto.unitPrice ?? 0),
    stockQuantity: Number(dto.stockQuantity ?? 0),
    active: dto.active ?? true
  };
}
