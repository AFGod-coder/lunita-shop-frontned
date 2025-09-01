import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  {
    path: 'auth/login',
    loadComponent: () => import('./shared/components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./shared/components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./shared/components/product-list/product-list.component').then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./shared/components/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },
  {
    path: 'cart',
    loadComponent: () => import('./shared/components/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/components/order-list/order-list.component').then(m => m.OrderListComponent)
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/components/order-detail/order-detail.component').then(m => m.OrderDetailComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },{
    path: 'admin/products',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-management/product-management.component').then(m => m.ProductManagementComponent)
  },
  {
    path: 'admin/products/new',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-form/product-form.component').then(m => m.ProductFormComponent)
  },
  {
    path: 'admin/products/edit/:id',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-form/product-form.component').then(m => m.ProductFormComponent)
  },{
    path: 'admin/products',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-management/product-management.component').then(m => m.ProductManagementComponent)
  },
  {
    path: 'admin/products/new',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-form/product-form.component').then(m => m.ProductFormComponent)
  },
  {
    path: 'admin/products/edit/:id',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/product-form/product-form.component').then(m => m.ProductFormComponent)
  },
  {
    path: 'admin/orders',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/components/orders-management/orders-management.component').then(m => m.OrdersManagementComponent)
  },
  { path: '**', redirectTo: 'products' }
];