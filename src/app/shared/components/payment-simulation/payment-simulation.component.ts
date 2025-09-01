import { Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Order } from '../../models/order.model';
import { OrdersService } from '../../../core/services/orders.service';

@Component({
  selector: 'app-payment-simulation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-simulation.component.html',
  styleUrls: ['./payment-simulation.component.css']
})
export class PaymentSimulationComponent {
  private ordersService = inject(OrdersService);

  @Input() order!: Order;
  @Output() paymentSuccess = new EventEmitter<Order>();
  @Output() paymentError = new EventEmitter<string>();
  @Output() paymentCancel = new EventEmitter<void>();

  cardNumber: string = '4242 4242 4242 4242';
  expiryDate: string = '12/25';
  cvv: string = '123';
  cardHolder: string = 'Juan Pérez';
  isLoading: boolean = false;
  errorMessage: string = '';

  processPayment(): void {
    this.isLoading = true;
    this.errorMessage = '';

    if (!this.isValidCard()) {
      this.errorMessage = 'Por favor completa todos los campos correctamente';
      this.isLoading = false;
      return;
    }
    setTimeout(() => {
      this.ordersService.simulatePayment(this.order.id).subscribe({
        next: (updatedOrder) => {
          this.isLoading = false;
          this.paymentSuccess.emit(updatedOrder);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Error al procesar el pago';
          this.paymentError.emit(this.errorMessage);
        }
      });
    }, 2000); 
  }

  cancelPayment(): void {
    this.paymentCancel.emit();
  }

  private isValidCard(): boolean {
    return this.cardNumber.trim().length >= 16 &&
           this.expiryDate.trim().length >= 5 &&
           this.cvv.trim().length >= 3 &&
           this.cardHolder.trim().length >= 3;
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 16) {
      value = value.substring(0, 16);
    }
    
    const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
    this.cardNumber = formatted;
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 4) {
      value = value.substring(0, 4);
    }
    
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    this.expiryDate = value;
  }
}