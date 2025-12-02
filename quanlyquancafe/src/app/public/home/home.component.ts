import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartItem } from '../../models/cart-item';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  errorMessage = '';
  selectedCategory: number = 1; // Mặc định chọn danh mục đầu tiên

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        // Nếu chưa có danh mục nào được chọn và có danh mục, chọn danh mục đầu tiên
        if (this.selectedCategory === 1 && this.categories.length > 0) {
          this.selectedCategory = this.categories[0].categoryId;
        }
      },
      error: (err) => {
        this.errorMessage = 'Không thể tải danh sách sản phẩm.';
        console.error(err);
      },
    });
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        // Tự động chọn danh mục đầu tiên khi load xong
        if (data.length > 0) {
          this.selectedCategory = data[0].categoryId;
        }
      },
      error: (err) => {
        this.errorMessage = 'Không thể tải danh sách danh mục.';
        console.error(err);
      },
    });
  }

  // Lấy 4 sản phẩm đầu tiên của danh mục được chọn
  getProductsByCategory(categoryId: number): Product[] {
    return this.products
      .filter((product) => product.categoryId === categoryId)
      .slice(0, 4); // Giới hạn 4 sản phẩm
  }

  // Chọn danh mục
  selectCategory(categoryId: number): void {
    this.selectedCategory = categoryId;
  }

  // Lấy tên danh mục
  getCategoryName(categoryId: number): string {
    const category = this.categories.find(
      (cat) => cat.categoryId === categoryId
    );
    return category ? category.categoryName : '';
  }

  addToCart(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      alert('Bạn phải đăng nhập mới được thêm sản phẩm vào giỏ hàng.');
      return;
    }

    const userId = this.authService.getUserId() ?? undefined;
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
        alert(`${product.productName} đã được thêm vào giỏ hàng.`);
      },
      error: (err) => {
        console.error('Lỗi khi thêm vào giỏ:', err);
        alert('Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng.');
      },
    });
  }
}
