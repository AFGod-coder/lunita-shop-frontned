import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrdersService } from '../../../core/services/orders.service';
import { AuthService } from '../../../core/services/auth.service';
import { Order, OrderStatus } from '../../models/order.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {
  private ordersService = inject(OrdersService);
  private authService = inject(AuthService);

  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading: boolean = true;
  error: string = '';

  statusFilter: OrderStatus | 'ALL' = 'ALL';
  startDate: string = '';
  endDate: string = '';
  searchTerm: string = '';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = '';

    const filters: any = {};
    
    if (this.statusFilter !== 'ALL') {
      filters.status = this.statusFilter;
    }
    
    if (this.startDate) {
      filters.from = this.startDate;
    }
    
    if (this.endDate) {
      filters.to = this.endDate;
    }

    this.ordersService.getOrders(filters).subscribe({
      next: (orders) => {
        this.orders = Array.isArray(orders) ? orders : [];
        this.filteredOrders = [...this.orders];
        this.applySearchFilter();
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar los pedidos';
        this.isLoading = false;
        console.error('Error loading orders:', error);
      }
    });
  }

  applySearchFilter(): void {
    if (!this.searchTerm) {
      this.filteredOrders = [...this.orders];
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredOrders = this.orders.filter(order =>
      order.id.toString().includes(term) ||
      order.total.toString().includes(term) ||
      order.status.toLowerCase().includes(term)
    );
  }

  applyFilters(): void {
    this.loadOrders();
  }

  clearFilters(): void {
    this.statusFilter = 'ALL';
    this.startDate = '';
    this.endDate = '';
    this.searchTerm = '';
    this.loadOrders();
  }

  getStatusBadgeClass(status: OrderStatus): string {
    switch (status) {
      case 'CREATED': return 'bg-warning';
      case 'PAID': return 'bg-success';
      case 'CANCELLED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusText(status: OrderStatus): string {
    switch (status) {
      case 'CREATED': return 'Pendiente';
      case 'PAID': return 'Pagado';
      case 'CANCELLED': return 'Cancelado';
      default: return status;
    }
  }
}