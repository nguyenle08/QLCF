import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = 'https://localhost:7132/api/orders';

  private ordersSubject = new BehaviorSubject<Order[]>([]);
  orders$ = this.ordersSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadOrders(): void {
    this.getAllOrders().subscribe((orders) => {
      const fixedOrders = (orders || []).map((order) => ({
        ...order,
        orderDate: new Date(order.orderDate),
      }));
      this.ordersSubject.next(fixedOrders);
    });
  }

  create(order: Order): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, order);
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}`);
  }

  getUserOrders(userId:number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/by-user?userId=${userId}`);
  }

  getOrdersByStatus(status: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}?status=${status}`);
  }

  getOrderDetail(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  updateOrderStatus(update: {
    orderId: string;
    status: Order['status'];
    isPaid: boolean;
    tableId?: number;
  }): Observable<any> {
    return this.http.put(`${this.apiUrl}/${update.orderId}/status`, {
      status: update.status,
      isPaid: update.isPaid,
      tableId: update.tableId,
    });
  }
}
