import { Routes } from '@angular/router';

import { HomeComponent } from './public/home/home.component';
import { MenuComponent } from './public/menu/menu.component';
import { LayoutComponent } from './public/layout/layout.component';
import { AdminLayoutComponent } from '././admin_layout/admin-layout/admin-layout.component';

import { CategoryComponent } from './admin/category/category.component';
import { ProductComponent } from './admin/product/product.component';
import { OrdersComponent } from './admin/order/orders/orders.component';

import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { PaymentComponent } from './public/payment/payment.component';
import { UserOrdersComponent } from './customer/user-orders/user-orders.component';
import { ChangePasswordComponent } from './auth/change-password/change-password.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ReservationFormComponent } from './customer/reservation/reservation.component';
import { DashboardComponent } from './admin/dashboard/dashboard.component';
import { AdminCreateOrderComponent } from './admin/order/admin-create-order/admin-create-order.component';
import { UserManagementComponent } from './admin/user-management/user-management.component';
import { BillComponent } from './admin/order/bill/bill.component';
import { ReservationManagementComponent } from './admin/reservation-management/reservation-management.component';
import { ProductDetailComponent } from './public/product-detail/product-detail.component';
import { AboutComponent } from './public/about/about.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', component: HomeComponent, pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'menu', component: MenuComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'product/:id', component: ProductComponent },
      { path: 'payment', component: PaymentComponent },
      { path: 'user-order', component: UserOrdersComponent },
      { path: 'change-password', component: ChangePasswordComponent },
      { path: 'forgot-password', component: ForgotPasswordComponent },
      { path: 'reservation', component: ReservationFormComponent },
      { path: 'product-detail/:id', component: ProductDetailComponent },
      { path: 'about', component: AboutComponent },
    ],
  },

  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      { path: '', component: DashboardComponent, pathMatch: 'full' },
      { path: 'categories', component: CategoryComponent },
      { path: 'products', component: ProductComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'create-order', component: AdminCreateOrderComponent },
      { path: 'bill', component: BillComponent },
      { path: 'reservation', component: ReservationManagementComponent },
      { path: 'user-management', component: UserManagementComponent },
    ],
  },
  { path: '', redirectTo: '/admin', pathMatch: 'full' },
];
