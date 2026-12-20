export interface Customer {
  customerId: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
}

export interface CustomerPayload {
  customerName: string;
  email: string;
  phone: string;
  address: string;
}

export interface CustomerDto {
  customerId?: number;
  id?: number;
  customerName?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export function mapCustomerFromDto(dto: CustomerDto): Customer {
  return {
    customerId: dto.customerId ?? dto.id ?? 0,
    customerName: dto.customerName ?? dto.name ?? '',
    email: dto.email ?? '',
    phone: dto.phone ?? '',
    address: dto.address ?? ''
  };
}
