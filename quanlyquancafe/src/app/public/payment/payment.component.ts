import { Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { TableService } from '../../services/table.service';

import { CartItem } from '../../models/cart-item';
import { Order } from '../../models/order';
import { Table } from '../../models/table';
import { Reservation } from '../../models/reservation';

import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { formatDate } from '@angular/common';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss'],
})
export class PaymentComponent implements OnInit {
  cartItems: CartItem[] = [];
  tables: Table[] = [];

  name: string = '';
  phone: string = '';
  note: string = '';
  paymentMethod: 'cash' | 'bank' = 'cash';

  selectedTableId: number | null = null;
  reservedTable?: Reservation;

  originalTotal = 0;
  total = 0;
  finalTotal = 0;

  isSubmitting = false;
  orderSubmitted = false;

  orderId = '';
  qrCodeUrl = '';

  currentUserId: number | null = null;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private reservationService: ReservationService,
    private tableService: TableService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadTables();
    const user = this.authService.getCurrentUser();
    if (user) {
      this.name = user.fullName || '';
      this.phone = user.phone || '';
      this.currentUserId = user.userId;

      this.loadReservation(user.userId);
    }

    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items;
      this.updateTotal();
    });
  }
  loadTables(): void {
    this.tableService.getTables().subscribe({
      next: (res) => (this.tables = res),
      error: (err) => console.error('Lỗi khi lấy danh sách bàn:', err),
    });
  }
  loadReservation(userId: number): void {
    const today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
    this.reservationService.getUserAllReservations(userId, today).subscribe({
      next: (reservations) => {
        if (reservations.length > 0) {
          this.reservedTable = reservations[0];
          this.selectedTableId = this.reservedTable.tableId ?? null;
        }
      },
      error: (err) => console.log('Không có đặt bàn hôm nay hoặc lỗi:', err),
    });
  }

  updateTotal(): void {
    this.originalTotal = this.cartService.getTotal(this.cartItems);
    this.total = this.originalTotal;
  }

  isValidPhone(phone: string): boolean {
    return /^(0|\+84)[0-9]{9}$/.test(phone);
  }

  generateBankTransferQR(): string {
    const bankCode = 'MB';
    const accountNumber = '0348257627';
    const accountName = 'NGUYEN THI HOAI';
    const amount = this.total;
    const info = `TT ${this.orderId} - ${this.name}`.replace(/\s+/g, '-');

    return `https://img.vietqr.io/image/${bankCode}-${accountNumber}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(
      info
    )}&accountName=${encodeURIComponent(accountName)}`;
  }

  submitOrder(): void {
    if (!this.name || !this.phone || !this.isValidPhone(this.phone)) {
      alert('Vui lòng nhập đầy đủ và đúng thông tin khách hàng');
      return;
    }

    if (this.isSubmitting || this.orderSubmitted) return;

    this.isSubmitting = true;
    this.updateTotal();
    this.orderId = Date.now().toString(36).slice(-5).toUpperCase();

    const order: Order = {
      orderId: this.orderId,
      userId: this.currentUserId ?? undefined,
      tableId: this.selectedTableId ?? undefined,
      orderDate: new Date().toISOString(),
      status: 'Pending',
      isPaid: false,
      customerName: this.name,
      customerPhone: this.phone,
      note: this.note,
      paymentMethod: this.paymentMethod,
      orderDetails: this.cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
      })),
    };
    this.orderService.create(order).subscribe({
      next: () => {
        this.finalTotal = this.total;
        this.orderSubmitted = true;

        if (this.paymentMethod === 'bank') {
          this.qrCodeUrl = this.generateBankTransferQR();
        }

        if (this.currentUserId) {
          this.cartService.clearCart(this.currentUserId).subscribe(() => {
            this.afterOrderSubmitted();
          });
        } else {
          this.afterOrderSubmitted();
        }
      },
      error: (err) => {
        console.error('Lỗi khi gửi đơn hàng:', err);
        alert('Gửi đơn hàng thất bại: ' + (err.error?.message || err.message));
        this.isSubmitting = false;
      },
    });
  }
  afterOrderSubmitted(): void {
    this.cartService.setCartItems([]);
    this.cartItems = [];
    this.total = 0;

    if (this.paymentMethod === 'cash') {
      this.router.navigate(['/customer/user-orders']);
    }

    this.isSubmitting = false;
  }
  getReservedTableName(): string {
    const table = this.tables.find(
      (t) => t.tableId === this.reservedTable?.tableId
    );
    return table?.tableName ?? 'Không xác định';
  }
}
