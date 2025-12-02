import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartItem } from '../../models/cart-item';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  errorMessage = '';
  selectedCategory: number | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (err) => {
        this.errorMessage = 'Không thể tải danh sách sản phẩm.';
        console.error(err);
      },
    });

    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        this.errorMessage = 'Không thể tải danh sách danh mục.';
        console.error(err);
      },
    });
  }

  selectCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;
  }

  filteredProducts(): Product[] {
    if (this.selectedCategory === null) {
      return this.products;
    }
    return this.products.filter(
      (product) => product.categoryId === this.selectedCategory
    );
  }

  filteredProductsByCategory(categoryId: number): Product[] {
    return this.products.filter((product) => product.categoryId === categoryId);
  }
  addToCart(product: Product) {
    if (!this.authService.isLoggedIn()) {
      alert('Bạn phải đăng nhập mới được thêm sản phẩm vào giỏ hàng.');
      return;
    }
    const userId = this.authService.getUserId(); //?? undefined
    if (!userId) {
      console.error('Không có userId. Vui lòng đăng nhập lại.');
      return;
    }

    const cartItem: CartItem = {
      cartItemId: 0,
      productId: product.productId,
      quantity: 1,
      dateAdded: new Date().toISOString(),
      product: product,
      userId,
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.cartService.getCart(userId).subscribe((items) => {
          this.cartService.setCartItems(items);
          alert(`${product.productName} đã được thêm vào giỏ.`);
        });
      },
      error: (err) => console.error('Lỗi khi thêm vào giỏ:', err),
    });
  }
}
