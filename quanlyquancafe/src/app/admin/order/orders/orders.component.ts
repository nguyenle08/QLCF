import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';

import { OrderService } from '../../../services/order.service';
import { ProductService } from '../../../services/product.service';
import { TableService } from '../../../services/table.service';
import { OrderUtilsService } from '../../../services/order-utils.service';

import { Order } from '../../../models/order';
import { Product } from '../../../models/product';

import { AdminCreateOrderComponent } from '../admin-create-order/admin-create-order.component';
import { BillComponent } from '../bill/bill.component';
import { OrderDetailComponent } from '../order-detail/order-detail.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    HttpClientModule,
    NgxPaginationModule,
    AdminCreateOrderComponent,
    BillComponent,
    OrderDetailComponent,
  ],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
  showForm = false;
  selectedOrder: Order | null = null;
  orderToPrint?: Order | null = null;

  orders: Order[] = [];
  products: Product[] = [];
  filteredOrders: Order[] = [];

  page = 1;
  searchTerm = '';
  selectedStatus: Order['status'] | '' = '';

  statuses = [
    { value: 'Pending', label: 'Chờ xử lý', className: 'status-pending' },
    {
      value: 'Processing',
      label: 'Đã xác nhận',
      className: 'status-processing',
    },
    { value: 'Cancelled', label: 'Đã huỷ', className: 'status-cancelled' },
    { value: 'Completed', label: 'Hoàn thành', className: 'status-completed' },
  ];

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private tableService: TableService,
    private orderUtils: OrderUtilsService
  ) {}

  ngOnInit(): void {
    this.orderService.orders$.subscribe((orders) => {
      this.orders = orders;
      this.applyFilters();
    });
    this.orderService.loadOrders();
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getAll().subscribe((products) => {
      this.products = products || [];
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredOrders = this.orders.filter((order) => {
      const matchesSearch =
        !term ||
        order.orderId?.toLowerCase().includes(term) ||
        order.customerName?.toLowerCase().includes(term) ||
        order.customerPhone?.toLowerCase().includes(term) ||
        order.status.toLowerCase().includes(term);

      const matchesStatus =
        !this.selectedStatus || order.status === this.selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }

  onSearchTermChange(): void {
    this.applyFilters();
  }

  getStatusClass(status: Order['status']): string {
    return this.statuses.find((s) => s.value === status)?.className || '';
  }

  getStatusLabel(status: string): string {
    return this.statuses.find((s) => s.value === status)?.label || status;
  }

  calculateTotal(order: Order | null): number {
    return this.orderUtils.calculateTotal(order);
  }

  getProductName(productId: number): string {
    return this.orderUtils.getProductName(this.products, productId);
  }

  onStatusChange(order: Order, event: Event): void {
    const newStatus = (event.target as HTMLSelectElement)
      .value as Order['status'];
    this.updateStatus(order, newStatus);
  }

  updateStatus(order: Order, newStatus: Order['status']): void {
    if (order.status === newStatus) {
      alert('Trạng thái đơn hàng chưa thay đổi');
      return;
    }

    const label = this.getStatusLabel(newStatus);
    if (
      !confirm(
        `Xác nhận chuyển trạng thái đơn hàng ${order.orderId} thành "${label}"?`
      )
    ) {
      this.orderService.loadOrders();
      return;
    }

    const isPaid = newStatus === 'Completed' || newStatus === 'Processing';

    this.orderService
      .updateOrderStatus({
        orderId: order.orderId,
        status: newStatus,
        isPaid,
        tableId: order.tableId ?? undefined,
      })
      .subscribe({
        next: () => {
          alert(`Đơn hàng ${order.orderId} đã cập nhật trạng thái: ${label}`);
          this.orderService.loadOrders();
        },
        error: (err) => {
          console.error('Update status error', err);
          alert('Lỗi khi cập nhật trạng thái đơn hàng');
          this.orderService.loadOrders();
        },
      });
  }

  viewOrder(orderId: string): void {
    this.orderService.getOrderDetail(orderId).subscribe((order) => {
      if (order) {
        order.orderDate = new Date(order.orderDate);
        this.selectedOrder = order;
      } else {
        this.selectedOrder = null;
      }
    });
  }

  closeDetail(): void {
    this.selectedOrder = null;
  }

  printSelectedInvoice(orderId: string): void {
    this.orderService.getOrderDetail(orderId).subscribe((order) => {
      this.orderToPrint = order;
      setTimeout(() => {
        window.print();
        this.orderToPrint = null;
      }, 100);
    });
  }
}
