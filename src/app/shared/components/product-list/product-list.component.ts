import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../../../core/services/products.service';
import { Product } from '../../models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  private productsService = inject(ProductsService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  products: Product[] = [];
  categories: string[] = [];
  filterForm: FormGroup;
  isLoading: boolean = true;
  error: string = '';

  constructor() {
    this.filterForm = this.fb.group({
      search: [''],
      category: [''],
      priceMin: [''],
      priceMax: ['']
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    
    this.filterForm.valueChanges.subscribe(() => {
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.error = '';
    const filters = this.filterForm.value;
    
    this.productsService.getProducts(filters).subscribe({
      next: (products) => {
        this.products = Array.isArray(products) ? products : [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.error = 'Error al cargar los productos';
        this.products = [];
        this.isLoading = false;
      }
    });
  }

  loadCategories(): void {
    this.categories = ['Electrónicos', 'Ropa', 'Hogar', 'Deportes', 'Libros'];
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  viewProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    this.cartService.addToCart(product, 1);
    
    const button = event.target as HTMLButtonElement;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="bi bi-check me-1"></i>Agregado';
    button.classList.add('btn-success');
    button.classList.remove('btn-outline-primary');
    
    setTimeout(() => {
      button.innerHTML = originalText;
      button.classList.remove('btn-success');
      button.classList.add('btn-outline-primary');
    }, 2000);
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }
}