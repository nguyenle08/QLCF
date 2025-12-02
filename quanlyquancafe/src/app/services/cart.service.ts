import { Injectable, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, of } from 'rxjs';
import { CartItem } from '../models/cart-item';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private apiUrl = 'https://localhost:7132/api/cartitems';

  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private http: HttpClient) {}

  setCartItems(items: CartItem[]) {
    this.cartItemsSubject.next(items);
  }

  getCart(userId: number): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`);
  }

  addToCart(item: CartItem): Observable<CartItem> {
    return this.http.post<CartItem>(this.apiUrl, item);
  }

  updateCartItem(item: CartItem, userId: number): Observable<CartItem> {
    return this.http.put<CartItem>(
      `${this.apiUrl}/${item.cartItemId}?userId=${userId}`,
      item
    );
  }

  updateQuantity(
    item: CartItem,
    userId: number,
    quantityOrChange: number,
    isAbsolute = false
  ): Observable<CartItem | null> {
    const newQuantity = isAbsolute
      ? Math.min(Math.max(1, quantityOrChange), 99)
      : item.quantity + quantityOrChange;

    if (newQuantity !== item.quantity) {
      const updatedItem = { ...item, quantity: newQuantity };
      return this.updateCartItem(updatedItem, userId);
    }

    return of(item);
  }

  removeItem(cartItemId: number, userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${cartItemId}?userId=${userId}`);
  }

  clearCart(userId: number): Observable<any[]> {
    const items = this.cartItemsSubject.value;
    if (items.length === 0) return of([]);

    const deleteRequests = items.map((item) =>
      this.http.delete(`${this.apiUrl}/${item.cartItemId}?userId=${userId}`)
    );

    return forkJoin(deleteRequests);
  }

  getTotal(cartItems: CartItem[]): number {
    return cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  }
}
