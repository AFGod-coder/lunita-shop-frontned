import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { OrdersService } from '../../../../core/services/orders.service';
import { ProductsService } from '../../../../core/services/products.service';
import { AuthService } from '../../../../core/services/auth.service';
import { OrderStatus } from '../../../../shared/models/order.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  private ordersService = inject(OrdersService);
  private productsService = inject(ProductsService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Estadísticas
  stats: any = {
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalUsers: 0,
    ordersByStatus: {},
    recentOrders: []
  };

  isLoading: boolean = true;
  error: string = '';

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    // Cargar datos en paralelo
    Promise.all([
      this.loadOrdersData(),
      this.loadProductsData(),
      this.loadUsersData()
    ]).then(() => {
      this.isLoading = false;
    }).catch(error => {
      this.error = 'Error al cargar el dashboard';
      this.isLoading = false;
      console.error('Error loading dashboard:', error);
    });
  }

  private async loadOrdersData(): Promise<void> {
    try {
      const orders = await this.ordersService.getOrders({}).toPromise() || [];
      this.stats.totalOrders = orders.length;
      this.stats.totalRevenue = orders
        .filter(order => order.status === 'PAID')
        .reduce((sum, order) => sum + order.total, 0);
      
      this.stats.ordersByStatus = {
        'CREATED': orders.filter(o => o.status === 'CREATED').length,
        'PAID': orders.filter(o => o.status === 'PAID').length,
        'CANCELLED': orders.filter(o => o.status === 'CANCELLED').length
      };

      // Ordenar por fecha y tomar los 5 más recientes
      this.stats.recentOrders = orders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
    } catch (error) {
      console.error('Error loading orders data:', error);
    }
  }

  private async loadProductsData(): Promise<void> {
    try {
      const products = await this.productsService.getProducts({}).toPromise() || [];
      this.stats.totalProducts = products.length;
    } catch (error) {
      console.error('Error loading products data:', error);
    }
  }

  private async loadUsersData(): Promise<void> {
    try {
      // Como no tienes UsersService, estimamos basado en orders
      const orders = await this.ordersService.getOrders({}).toPromise() || [];
      const uniqueUserIds = new Set(orders.map(order => order.userId));
      this.stats.totalUsers = uniqueUserIds.size;
    } catch (error) {
      console.error('Error loading users data:', error);
      this.stats.totalUsers = 0;
    }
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

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  refreshDashboard(): void {
    this.loadDashboardData();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }
}