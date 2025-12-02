import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';

import { Product } from '../../models/product';
import { Category } from '../../models/category';

import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css'],
})
export class ProductComponent implements OnInit {
  showForm = false;
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  selectedCategory: number = 0;
  searchTerm: string = '';
  page = 1;

  selectedFile: File | null = null;
  selectedProduct: Product | null = null;

  product: Product = this.initProduct();

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  initProduct(): Product {
    return {
      productId: 0,
      productName: '',
      description: '',
      imageUrl: '',
      price: 0,
      categoryId: 0,
    };
  }

  loadProducts(): void {
    this.productService.getAll().subscribe((data) => {
      this.products = data;
      this.applyFilters();
    });
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe((data) => {
      this.categories = data;
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredProducts = this.products.filter((p) => {
      const matchesSearch =
        !term ||
        p.productName?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term);

      const matchesCategory =
        !this.selectedCategory || p.categoryId === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  onSearchTermChange(): void {
    this.applyFilters();
  }

  getCategoryName(categoryId: number): string {
    return (
      this.categories.find((c) => c.categoryId === categoryId)?.categoryName ||
      'Không rõ'
    );
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  uploadImage(): void {
    if (!this.selectedFile) {
      alert('Vui lòng chọn file ảnh!');
      return;
    }

    this.productService.uploadImage(this.selectedFile).subscribe({
      next: (res) => {
        if (res.status === 'Success') {
          this.product.imageUrl = res.filePath;
          alert('Upload ảnh thành công');
          this.selectedFile = null;
        } else {
          alert('Upload ảnh thất bại: ' + res.status);
        }
      },
      error: () => {
        alert('Lỗi khi upload ảnh');
      },
    });
  }

  onSubmit(): void {
    if (!this.validateProduct()) return;

    const isNew = this.product.productId === 0;
    const request = isNew
      ? this.productService.create(this.product)
      : this.productService.update(this.product.productId, this.product);

    request.subscribe({
      next: () => {
        alert(`${isNew ? 'Thêm' : 'Cập nhật'} sản phẩm thành công`);
        this.loadProducts();
        this.resetForm();
        this.showForm = false;
      },
      error: (err) => {
        console.error('Lỗi:', err);
        alert(`Lỗi khi ${isNew ? 'thêm' : 'cập nhật'} sản phẩm`);
      },
    });
  }

  validateProduct(): boolean {
    if (!this.product.productName?.trim()) {
      alert('Tên sản phẩm không được để trống');
      return false;
    }
    if (!this.product.price || this.product.price <= 0) {
      alert('Giá sản phẩm phải lớn hơn 0');
      return false;
    }
    if (!this.product.categoryId) {
      alert('Vui lòng chọn danh mục sản phẩm');
      return false;
    }
    if (!this.product.imageUrl) {
      alert('Vui lòng upload ảnh trước khi lưu');
      return false;
    }
    return true;
  }

  editProduct(product: Product): void {
    this.product = { ...product };
    this.selectedFile = null;
    this.showForm = true;
  }

  deleteProduct(id: number): void {
    if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
      this.productService.delete(id).subscribe({
        next: () => {
          alert('Xóa sản phẩm thành công');
          this.loadProducts();
        },
        error: () => {
          alert('Lỗi khi xóa sản phẩm');
        },
      });
    }
  }

  viewProduct(product: Product): void {
    this.selectedProduct = product;
  }

  closeDetail(): void {
    this.selectedProduct = null;
  }

  resetForm(): void {
    this.product = this.initProduct();
    this.selectedFile = null;
  }
}
