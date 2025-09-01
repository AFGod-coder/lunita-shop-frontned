export interface Product {
    id: number;
    name: string;
    category: string;
    description: string;
    price: number;
    stock: number;
    images: string[];
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface ProductFilters {
    search?: string;
    category?: string;
    priceMin?: number;
    priceMax?: number;
    page?: number;
    size?: number;
    sort?: string;
  }