import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models/cart-item';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css'],
})
export class ProductDetailComponent implements OnInit {
  product!: Product;
  errorMessage = '';
  loading = true;
  quantity: number = 1;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.productService.getById(id).subscribe({
        next: (data) => {
          this.product = data;
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Không tìm thấy sản phẩm.';
          this.loading = false;
        },
      });
    } else {
      this.errorMessage = 'ID sản phẩm không hợp lệ.';
      this.loading = false;
    }
  }

  increaseQty(): void {
    this.quantity++;
  }

  decreaseQty(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }
  addToCart(product: Product) {
    if (!this.authService.isLoggedIn()) {
      alert('Bạn phải đăng nhập mới được thêm sản phẩm vào giỏ hàng.');
      return;
    }
    const userId = this.authService.getUserId(); // ?? undefined;
    if (!userId) {
      console.error('Không có userId. Vui lòng đăng nhập lại.');
      return;
    }
    const cartItem: CartItem = {
      cartItemId: 0,
      productId: product.productId,
      quantity: this.quantity,
      dateAdded: new Date().toISOString(),
      product: product,
      userId,
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.cartService.getCart(userId).subscribe((items) => {
          this.cartService.setCartItems(items);
          alert(`${product.productName} đã được thêm vào giỏ hàng.`);
        });
      },
      error: (err) => console.error('Lỗi khi thêm vào giỏ:', err),
    });
  }
  goToPayment() {
    if (!this.authService.isLoggedIn()) {
      alert('Bạn phải đăng nhập mới được mua hàng.');
      return;
    }

    const userId = this.authService.getUserId(); //?? undefined;
    if (!userId) {
      console.error('Không có userId. Vui lòng đăng nhập lại.');
      return;
    }

    const cartItem: CartItem = {
      cartItemId: 0,
      productId: this.product.productId,
      quantity: this.quantity,
      dateAdded: new Date().toISOString(),
      product: this.product,
      userId,
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.cartService.getCart(userId).subscribe((items) => {
          this.cartService.setCartItems(items);
        });
        this.router.navigate(['/payment']);
      },
      error: (err) => {
        console.error('Lỗi khi thêm vào giỏ hàng:', err);
        alert('Thêm vào giỏ hàng thất bại. Vui lòng thử lại.');
      },
    });
  }
}
