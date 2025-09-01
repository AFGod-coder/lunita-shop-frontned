import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { OrdersService } from '../../../core/services/orders.service';
import { Order, OrderStatus } from '../../models/order.model';
import { PaymentSimulationComponent } from '../payment-simulation/payment-simulation.component';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, PaymentSimulationComponent],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ordersService = inject(OrdersService);
  private authService = inject(AuthService);

  order: Order | null = null;
  isLoading: boolean = true;
  error: string = '';
  showPayment: boolean = false;
  isProcessing: boolean = false;

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    
    if (orderId) {
      this.loadOrder(parseInt(orderId));
    } else {
      this.router.navigate(['/orders']);
    }
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.error = '';
    
    this.ordersService.getOrder(id).subscribe({
      next: (order) => {
        this.order = order;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = error.message || 'Error al cargar el pedido';
        this.isLoading = false;
        console.error('Error loading order:', error);
      }
    });
  }

  showPaymentSimulation(): void {
    this.showPayment = true;
  }

  hidePaymentSimulation(): void {
    this.showPayment = false;
  }

  onPaymentSuccess(updatedOrder: Order): void {
    this.order = updatedOrder;
    this.showPayment = false;
    
    alert('¡Pago procesado exitosamente! El pedido ha sido marcado como pagado.');
  }

  onPaymentError(errorMessage: string): void {
    this.error = errorMessage;
    this.showPayment = false;
  }

  onPaymentCancel(): void {
    this.showPayment = false;
  }

  cancelOrder(): void {
    if (!this.order) return;

    if (confirm('¿Estás seguro de que quieres cancelar este pedido?')) {
      this.isProcessing = true;
      
      this.ordersService.updateOrderStatus(this.order.id, 'CANCELLED').subscribe({
        next: (updatedOrder) => {
          this.order = updatedOrder;
          this.isProcessing = false;
          alert('Pedido cancelado exitosamente');
        },
        error: (error) => {
          this.error = error.message || 'Error al cancelar el pedido';
          this.isProcessing = false;
        }
      });
    }
  }

  getTotalItems(): number {
    if (!this.order || !this.order.items) return 0;
    return this.order.items.reduce((total, item) => total + item.quantity, 0);
  }

  canPayOrder(): boolean {
    return this.order?.status === 'CREATED' && this.isCustomer();
  }

  canCancelOrder(): boolean {
    return this.order?.status === 'CREATED' && this.isCustomer();
  }

  isCustomer(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'CUSTOMER';
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  getStatusBadgeClass(status: OrderStatus): string {
    switch (status) {
      case 'CREATED': return 'bg-secondary';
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

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}