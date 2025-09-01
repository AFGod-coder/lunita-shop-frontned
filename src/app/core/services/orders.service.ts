import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { Order, CreateOrderRequest, OrderStatus } from '../../shared/models/order.model';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/orders`;

  getOrders(filters?: {
    status?: OrderStatus;
    from?: string;
    to?: string;
    page?: number;
    size?: number;
    userId?: number;
  }): Observable<Order[]> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.status) params = params.append('status', filters.status);
      if (filters.from) params = params.append('startDate', filters.from);
      if (filters.to) params = params.append('endDate', filters.to);
      if (filters.page) params = params.append('page', filters.page?.toString() || '0');
      if (filters.size) params = params.append('size', filters.size?.toString() || '10');
      
      if (!this.authService.isAdmin() && !filters?.userId) {
        const user = this.authService.getCurrentUser();
        if (user && user.id) {
          params = params.append('userId', user.id.toString());
        }
      }
      
      if (filters?.userId) {
        params = params.append('userId', filters.userId.toString());
      }
    } else {
      if (!this.authService.isAdmin()) {
        const user = this.authService.getCurrentUser();
        if (user && user.id) {
          params = params.append('userId', user.id.toString());
        }
      }
    }

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(response => {
        if (Array.isArray(response)) {
          return response;
        } else if (response && Array.isArray(response.content)) {
          return response.content;
        } else if (response && Array.isArray(response.orders)) {
          return response.orders;
        } else {
          console.warn('Formato de respuesta inesperado:', response);
          return [];
        }
      }),
      catchError(error => {
        console.error('Error loading orders:', error);
        return of([]);
      })
    );
  }

  getOrdersPaginated(filters?: {
    status?: OrderStatus;
    from?: string;
    to?: string;
    page?: number;
    size?: number;
    userId?: number;
  }): Observable<PaginatedResponse<Order>> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.status) params = params.append('status', filters.status);
      if (filters.from) params = params.append('startDate', filters.from);
      if (filters.to) params = params.append('endDate', filters.to);
      if (filters.page) params = params.append('page', (filters.page || 0).toString());
      if (filters.size) params = params.append('size', (filters.size || 10).toString());
      
      if (!this.authService.isAdmin() && !filters.userId) {
        const user = this.authService.getCurrentUser();
        if (user && user.id) {
          params = params.append('userId', user.id.toString());
        }
      }
      
      if (filters.userId) {
        params = params.append('userId', filters.userId.toString());
      }
    }

    return this.http.get<PaginatedResponse<Order>>(this.apiUrl, { params }).pipe(
      catchError(error => {
        console.error('Error loading orders:', error);
        return of({
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: filters?.size || 10,
          number: filters?.page || 0,
          first: true,
          last: true
        });
      })
    );
  }

  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error loading order:', error);
        throw error;
      })
    );
  }

  createOrder(orderRequest: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, orderRequest).pipe(
      catchError(error => {
        console.error('Error creating order:', error);
        throw error;
      })
    );
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${id}/status`, null, {
      params: { status }
    }).pipe(
      catchError(error => {
        console.error('Error updating order status:', error);
        throw error;
      })
    );
  }

  simulatePayment(orderId: number): Observable<Order> {
    return this.updateOrderStatus(orderId, 'PAID');
  }

  getRecentOrders(limit: number = 5): Observable<Order[]> {
    return this.getOrders({}).pipe(
      map(orders => orders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit)
      )
    );
  }
}