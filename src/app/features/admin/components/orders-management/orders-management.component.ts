import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrdersService } from '../../../../core/services/orders.service';
import { Order, OrderStatus } from '../../../../shared/models/order.model';
import { AuthService } from '../../../../core/services/auth.service';
import { ProductsService } from '../../../../core/services/products.service';

@Component({
  selector: 'app-orders-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders-management.component.html',
  styleUrls: ['./orders-management.component.css']
})
export class OrdersManagementComponent implements OnInit {
  private ordersService = inject(OrdersService);
  private authService = inject(AuthService);
  private productsService = inject(ProductsService);
  private router = inject(Router);

  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading: boolean = true;
  error: string = '';

  statusFilter: OrderStatus | 'ALL' = 'ALL';
  startDate: string = '';
  endDate: string = '';
  searchTerm: string = '';
  userIdFilter: string = '';

  // Estadísticas
  totalOrders: number = 0;
  totalRevenue: number = 0;
  ordersByStatus: { [key: string]: number } = {};

  ngOnInit(): void {
    this.loadOrders();
    this.loadStatistics();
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

    if (this.userIdFilter) {
      filters.userId = parseInt(this.userIdFilter);
    }

    this.ordersService.getOrders(filters).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filteredOrders = [...orders];
        this.applySearchFilter();
        this.calculateStatistics();
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar los pedidos';
        this.orders = [];
        this.filteredOrders = [];
        this.isLoading = false;
        console.error('Error loading orders:', error);
      }
    });
  }

  private calculateStatistics(): void {
    this.totalOrders = this.orders.length;
    this.totalRevenue = this.orders
      .filter(order => order.status === 'PAID')
      .reduce((sum, order) => sum + order.total, 0);
    
    this.ordersByStatus = {
      'CREATED': this.orders.filter(o => o.status === 'CREATED').length,
      'PAID': this.orders.filter(o => o.status === 'PAID').length,
      'CANCELLED': this.orders.filter(o => o.status === 'CANCELLED').length
    };
  }

  loadStatistics(): void {
    // Como tu OrdersService no tiene getOrdersStatistics, calculamos localmente
    this.calculateStatistics();
  }

  applySearchFilter(): void {
    if (!this.searchTerm) {
      this.filteredOrders = [...this.orders];
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredOrders = this.orders.filter(order =>
      order.id.toString().includes(term) ||
      order.userId.toString().includes(term) ||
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
    this.userIdFilter = '';
    this.loadOrders();
  }

  updateOrderStatus(order: Order, newStatus: OrderStatus): void {
    if (!confirm(`¿Cambiar estado del pedido #${order.id} a ${newStatus}?`)) {
      return;
    }

    this.ordersService.updateOrderStatus(order.id, newStatus).subscribe({
      next: (updatedOrder) => {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
          this.filteredOrders = [...this.orders];
          this.calculateStatistics();
        }
        alert('Estado actualizado exitosamente');
      },
      error: (error) => {
        alert('Error al actualizar el estado: ' + (error.error?.message || error.message || 'Error desconocido'));
      }
    });
  }

  simulatePayment(orderId: number): void {
    this.ordersService.simulatePayment(orderId).subscribe({
      next: (updatedOrder) => {
        const index = this.orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
          this.orders[index] = updatedOrder;
          this.filteredOrders = [...this.orders];
          this.calculateStatistics();
        }
        alert('Pago simulado exitosamente');
      },
      error: (error) => {
        alert('Error al simular pago: ' + (error.error?.message || error.message || 'Error desconocido'));
      }
    });
  }

  viewOrderDetails(orderId: number): void {
    this.router.navigate(['/admin/orders', orderId]);
  }

  getStatusBadgeClass(status: OrderStatus): string {
    switch (status) {
      case 'CREATED': return 'bg-warning text-dark';
      case 'PAID': return 'bg-success';
      case 'CANCELLED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusText(status: OrderStatus): string {
    switch (status) {
      case 'CREATED': return 'Creado';
      case 'PAID': return 'Pagado';
      case 'CANCELLED': return 'Cancelado';
      default: return status;
    }
  }

  getOrdersCountByStatus(status: string): number {
    return this.ordersByStatus[status] || 0;
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }
}