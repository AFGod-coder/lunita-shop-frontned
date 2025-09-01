import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { Product, ProductFilters } from '../../shared/models/product.model';
import { environment } from '../../../environments/environment';

interface PaginatedResponse {
  content: Product[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})

export class ProductsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;

  getProducts(filters?: ProductFilters): Observable<Product[]> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.search) params = params.append('search', filters.search);
      if (filters.category) params = params.append('category', filters.category);
      if (filters.priceMin) params = params.append('minPrice', filters.priceMin.toString());
      if (filters.priceMax) params = params.append('maxPrice', filters.priceMax.toString());
      if (filters.page) params = params.append('page', filters.page.toString());
      if (filters.size) params = params.append('size', filters.size.toString());
      if (filters.sort) params = params.append('sortBy', filters.sort);
    }

    return this.http.get<PaginatedResponse>(this.apiUrl, { params }).pipe(
      map(response => {
        return Array.isArray(response.content) ? response.content : [];
      }),
      catchError(error => {
        console.error('Error loading products:', error);
        return of([]); 
      })
    );
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error loading product:', error);
        throw error; 
      })
    );
  }
  
  createProduct(product: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getProductsCount(): Observable<number> {
    return this.getProducts({}).pipe(
      map(products => products.length)
    );
  }

  getLowStockProducts(threshold: number = 10): Observable<Product[]> {
    return this.getProducts({}).pipe(
      map(products => products.filter(p => p.stock <= threshold))
    );
  }
}