import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductsService } from '../../../../core/services/products.service';
import { Product } from '../../../../shared/models/product.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.css']
})
export class ProductManagementComponent implements OnInit {
  private productsService = inject(ProductsService);
  private authService = inject(AuthService);
  private router = inject(Router);

  products: Product[] = [];
  isLoading: boolean = true;
  error: string = '';
  selectedProduct: Product | null = null;

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.error = '';

    this.productsService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar los productos';
        this.isLoading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  createProduct(): void {
    this.router.navigate(['/admin/products/new']);
  }

  editProduct(product: Product): void {
    this.router.navigate(['/admin/products/edit', product.id]);
  }

  deleteProduct(product: Product): void {
    if (!confirm(`¿Estás seguro de que quieres eliminar "${product.name}"?`)) {
      return;
    }

    this.productsService.deleteProduct(product.id).subscribe({
      next: () => {
        this.loadProducts(); 
        alert('Producto eliminado exitosamente');
      },
      error: (error) => {
        alert('Error al eliminar el producto: ' + (error.error?.message || 'Error desconocido'));
      }
    });
  }

  toggleProductStatus(product: Product): void {
    const newStatus = !product.active;
    const update = { active: newStatus };

    this.productsService.updateProduct(product.id, update).subscribe({
      next: (updatedProduct) => {
        const index = this.products.findIndex(p => p.id === product.id);
        if (index !== -1) {
          this.products[index] = updatedProduct;
        }
        alert(`Producto ${newStatus ? 'activado' : 'desactivado'} exitosamente`);
      },
      error: (error) => {
        alert('Error al actualizar el producto: ' + (error.error?.message || 'Error desconocido'));
      }
    });
  }
}