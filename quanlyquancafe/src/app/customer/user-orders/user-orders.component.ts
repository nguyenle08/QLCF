import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { Order } from '../../models/order';
import { Product } from '../../models/product';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { combineLatest } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-orders.component.html',
  styleUrl: './user-orders.component.scss',
})
export class UserOrdersComponent implements OnInit {
  orders: Order[] = [];
  products: Product[] = [];
  selectedOrder: Order | null = null;
  showOrderDialog = false;
  currentUserId?: number;

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.currentUserId = user?.userId;

    if (!this.currentUserId) {
      this.router.navigate(['/login']);
      return;
    }
    forkJoin([
      this.orderService.getUserOrders(this.currentUserId),
      this.productService.getAll(),
    ]).subscribe(([orders, products]) => {
      this.products = products;
      this.orders = orders
        .filter((order) => order.userId === this.currentUserId)
        .map((order) => ({
          ...order,
          orderDate: new Date(order.orderDate),
        }));
    });
  }

  getTotalAmount(order: Order): number {
    return order.orderDetails.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  getProductName(productId: number): string {
    const product = this.products.find((p) => p.productId === productId);
    return product ? product.productName : 'Unknown product';
  }

  openOrderDetail(order: Order) {
    this.selectedOrder = order;
    this.showOrderDialog = true;
  }

  closeOrderDetail() {
    this.selectedOrder = null;
    this.showOrderDialog = false;
  }
}
