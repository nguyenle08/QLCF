import {
  Component,
  EventEmitter,
  OnDestroy,
  Output,
  OnInit,
} from '@angular/core';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models/cart-item';
import { Subject, Observable, of } from 'rxjs';
import { map, switchMap, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
})
export class CartComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter<void>();

  cartItems$: Observable<CartItem[]>;
  total: number = 0;
  private destroy$ = new Subject<void>();
  userId!: number;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {
    this.cartItems$ = this.cartService.cartItems$;
  }

  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe((loggedIn) => {
      if (loggedIn) {
        const id = this.authService.getUserId();
        if (id) {
          this.userId = id;
          this.reloadCart();
        }
      } else {
        this.cartService.setCartItems([]);
      }
    });
    this.cartItems$.subscribe((items) => {
      this.total = this.cartService.getTotal(items);
    });
  }

  private reloadCart(): void {
    this.cartService
      .getCart(this.userId)
      .subscribe((items) => this.cartService.setCartItems(items));
  }

  updateQuantity(item: CartItem, change: number, isAbsolute = false): void {
    this.cartService
      .updateQuantity(item, this.userId, change, isAbsolute)
      .subscribe({
        next: () => this.reloadCart(),
        error: (err) => {
          console.error('Lỗi cập nhật số lượng:', err);
        },
      });
  }

  increaseQuantity(item: CartItem): void {
    this.updateQuantity(item, 1);
  }

  decreaseQuantity(item: CartItem): void {
    this.updateQuantity(item, -1);
  }

  onQuantityInputChange(item: CartItem, value: number): void {
    this.updateQuantity(item, value, true);
  }

  confirmRemove(item: CartItem): void {
    if (confirm('Bạn có chắc muốn xóa sản phẩm này không?')) {
      this.cartService.removeItem(item.cartItemId, this.userId).subscribe({
        next: () => this.reloadCart(),
        error: (err) => console.error('Lỗi khi xóa sản phẩm:', err),
      });
    }
  }

  clearCart(): void {
    if (confirm('Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?')) {
      this.cartService.clearCart(this.userId).subscribe({
        next: () => this.reloadCart(),
        error: (err) => console.error('Lỗi khi xóa giỏ hàng:', err),
      });
    }
  }

  trackByProductId(index: number, item: CartItem): number {
    return item.cartItemId;
  }

  goToPayment(): void {
    this.router.navigate(['/payment']);
    this.close.emit();
  }

  continueShopping(): void {
    this.router.navigate(['/menu']);
    this.close.emit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
