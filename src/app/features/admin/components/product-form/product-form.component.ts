import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '../../../../core/services/products.service';
import { Product } from '../../../../shared/models/product.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private authService = inject(AuthService);

  productForm: FormGroup;
  isEditMode: boolean = false;
  productId: number | null = null;
  isLoading: boolean = false;
  isSubmitting: boolean = false;
  error: string = '';

  categories: string[] = [
    'Electrónicos',
    'Ropa',
    'Hogar',
    'Deportes',
    'Libros',
    'Juguetes',
    'Belleza',
    'Alimentos'
  ];

  constructor() {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      active: [true],
      images: ['']
    });
  }

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }

    this.productId = this.route.snapshot.params['id'];
    this.isEditMode = !!this.productId;

    if (this.isEditMode) {
      this.loadProduct();
    }
  }

  loadProduct(): void {
    if (!this.productId) return;

    this.isLoading = true;
    this.productsService.getProduct(this.productId).subscribe({
      next: (product) => {
        this.productForm.patchValue({
          name: product.name,
          category: product.category,
          description: product.description,
          price: product.price,
          stock: product.stock,
          active: product.active,
          images: product.images?.join(',') || ''
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar el producto';
        this.isLoading = false;
        console.error('Error loading product:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isSubmitting = true;
    this.error = '';

    const formValue = this.productForm.value;
    const productData: Partial<Product> = {
      ...formValue,
      images: formValue.images ? formValue.images.split(',').map((url: string) => url.trim()).filter((url: string) => url) : []
    };

    const operation = this.isEditMode && this.productId
      ? this.productsService.updateProduct(this.productId, productData)
      : this.productsService.createProduct(productData);

    operation.subscribe({
      next: (product) => {
        this.isSubmitting = false;
        alert(`Producto ${this.isEditMode ? 'actualizado' : 'creado'} exitosamente`);
        this.router.navigate(['/admin/products']);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.error = error.error?.message || `Error al ${this.isEditMode ? 'actualizar' : 'crear'} el producto`;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/products']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      this.productForm.get(key)?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!field && field.invalid && (field.touched || field.dirty);
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;
    if (errors['required']) return 'Este campo es requerido';
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    if (errors['min']) return `El valor debe ser mayor o igual a ${errors['min'].min}`;
    
    return 'Campo inválido';
  }
}