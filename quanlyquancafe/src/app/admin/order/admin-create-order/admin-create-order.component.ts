import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ProductService } from '../../../services/product.service';
import { OrderService } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { TableService } from '../../../services/table.service';

import { Product } from '../../../models/product';
import { User } from '../../../models/user';
import { Order } from '../../../models/order';
import { Table } from '../../../models/table';

@Component({
  selector: 'app-admin-create-order',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-create-order.component.html',
  styleUrls: ['./admin-create-order.component.scss'],
})
export class AdminCreateOrderComponent implements OnInit {
  @Output() closeForm = new EventEmitter<void>();

  customers: User[] = [];
  filteredCustomers: User[] = [];
  products: Product[] = [];
  filteredProducts: Product[] = [];
  availableTables: Table[] = [];

  selectedUserId: number | null = null;
  selectedTableId: number | null = null;

  isGuest = false;
  customerName = '';
  customerPhone = '';
  searchCustomerTerm = '';
  searchTerm = '';
  adminNote = '';
  paymentMethod: Order['paymentMethod'] = 'cash';
  status: Order['status'] = 'Pending';

  orderItems: {
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }[] = [];

  orderCreated = false;
  orderId: string = '';
  name: string = '';
  total: number = 0;
  qrCodeUrl: string = '';

  constructor(
    private productService: ProductService,
    private tableService: TableService,
    private authService: AuthService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.loadProducts();
    this.loadTables();
  }

  loadTables(): void {
    this.tableService.getTables().subscribe((tables) => {
      this.availableTables = tables.filter((t) => t.status !== 'occupied');
    });
  }

  loadCustomers(): void {
    this.authService.getAll().subscribe((users) => {
      this.customers = users.filter((u) => u.role === 'customer');
      this.filteredCustomers = this.customers;
    });
  }

  searchCustomers(): void {
    const term = this.searchCustomerTerm.toLowerCase().trim();
    this.filteredCustomers = this.customers.filter(
      (c) =>
        c.userName.toLowerCase().includes(term) ||
        c.userId.toString().includes(term)
    );
  }

  loadProducts(): void {
    this.productService.getAll().subscribe((data) => {
      this.products = data;
    });
  }

  searchProducts(): void {
    const keyword = this.removeVietnameseTones(
      this.searchTerm.toLowerCase().trim()
    );

    this.filteredProducts = keyword
      ? this.products.filter((p) =>
          this.removeVietnameseTones(p.productName.toLowerCase()).includes(
            keyword
          )
        )
      : [];
  }

  addProduct(product: Product): void {
    const existing = this.orderItems.find(
      (i) => i.productId === product.productId
    );

    if (existing) {
      existing.quantity++;
    } else {
      this.orderItems.push({
        productId: product.productId,
        name: product.productName,
        price: product.price,
        quantity: 1,
      });
    }

    this.filteredProducts = [];
    this.searchTerm = '';
  }

  increaseQuantity(item: any): void {
    item.quantity++;
  }

  decreaseQuantity(item: any): void {
    if (item.quantity > 1) {
      item.quantity--;
    } else {
      this.removeItem(item);
    }
  }

  removeItem(item: any): void {
    this.orderItems = this.orderItems.filter(
      (i) => i.productId !== item.productId
    );
  }

  calculateTotal(): number {
    return this.orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  generateOrderId(): string {
    return 'ORD-' + Date.now().toString(36).slice(-5).toUpperCase();
  }

  getCustomerNameById(id: number | null): string {
    const user = this.customers.find((u) => u.userId === id);
    return user ? user.userName : 'Khách hàng';
  }

  createOrder(): void {
    if (!this.orderItems.length) {
      alert('Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }

    const phoneRegex = /^[0-9]{10,11}$/;

    if (this.isGuest) {
      if (!this.customerName.trim()) {
        alert('Vui lòng nhập tên khách hàng.');
        return;
      }
      if (this.customerPhone && !phoneRegex.test(this.customerPhone)) {
        alert('Số điện thoại không hợp lệ.');
        return;
      }
    }

    const order: Order = {
      orderId: this.generateOrderId(),
      orderDate: new Date(),
      tableId: this.selectedTableId ?? undefined,
      status: 'Pending',
      paymentMethod: this.paymentMethod,
      isPaid: false,
      note: this.adminNote,
      userId: this.isGuest ? undefined : this.selectedUserId!,
      customerName: this.isGuest ? this.customerName : undefined,
      customerPhone: this.isGuest ? this.customerPhone : undefined,
      orderDetails: this.orderItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    this.orderService.create(order).subscribe({
      next: (createdOrder: Order) => {
        this.orderCreated = true;
        this.orderId = createdOrder.orderId;

        this.name = this.isGuest
          ? createdOrder.customerName!
          : this.getCustomerNameById(createdOrder.userId!);
        this.total = this.calculateTotal();

        alert(
          this.paymentMethod === 'bank'
            ? 'Đặt hàng thành công! Vui lòng thanh toán bằng chuyển khoản.'
            : 'Đặt hàng thành công!'
        );

        this.orderService.loadOrders();
        this.resetForm();
        this.closeForm.emit();
      },
      error: (error) => {
        alert('Lỗi khi tạo đơn: ' + error.message);
      },
    });
  }

  resetForm(): void {
    this.isGuest = false;
    this.selectedUserId = null;
    this.customerName = '';
    this.customerPhone = '';
    this.adminNote = '';
    this.searchTerm = '';
    this.filteredProducts = [];
    this.orderItems = [];
    this.paymentMethod = 'cash';
    this.status = 'Pending';
    this.qrCodeUrl = '';
    this.orderId = '';
    this.name = '';
    this.total = 0;
  }

  onCancel(): void {
    this.closeForm.emit();
  }

  removeVietnameseTones(str: string): string {
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  }
}
