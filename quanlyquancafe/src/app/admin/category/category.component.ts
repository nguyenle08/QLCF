import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.css'],
})
export class CategoryComponent implements OnInit {
  showForm = false;
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  category: Category = this.initCategory();
  selectedCategory: Category | null = null;

  page = 1;
  searchTerm = '';

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.getAllCategories();
  }

  initCategory(): Category {
    return {
      categoryId: 0,
      categoryName: '',
      description: '',
    };
  }

  getAllCategories(): void {
    this.categoryService.getAll().subscribe((data) => {
      this.categories = data;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredCategories = this.categories.filter((category) => {
      return (
        !term ||
        category.categoryName?.toLowerCase().includes(term) ||
        category.description?.toLowerCase().includes(term)
      );
    });
  }

  onSubmit(): void {
    if (
      !this.category.categoryName ||
      this.category.categoryName.trim() === ''
    ) {
      alert('Tên danh mục không được để trống');
      return;
    }

    if (this.category.categoryId === 0) {
      this.categoryService.create(this.category).subscribe({
        next: () => {
          alert('Thêm danh mục thành công');
          this.getAllCategories();
          this.resetForm();
          this.showForm = false;
        },
        error: (err) => {
          console.error('Lỗi khi thêm danh mục:', err);
          alert('Lỗi khi thêm danh mục');
        },
      });
    } else {
      this.categoryService
        .update(this.category.categoryId, this.category)
        .subscribe({
          next: () => {
            alert('Cập nhật danh mục thành công');
            this.getAllCategories();
            this.resetForm();
            this.showForm = false;
          },
          error: (err) => {
            console.error('Lỗi khi cập nhật danh mục:', err);
            alert('Lỗi khi cập nhật danh mục');
          },
        });
    }
  }

  editCategory(c: Category): void {
    this.category = { ...c };
    this.showForm = true;
  }

  deleteCategory(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
      this.categoryService.delete(id).subscribe({
        next: () => {
          alert('Xóa danh mục thành công');
          this.getAllCategories();
        },
        error: () => {
          alert('Lỗi khi xóa danh mục');
        },
      });
    }
  }

  viewCategory(category: Category): void {
    this.selectedCategory = category;
  }

  closeDetail(): void {
    this.selectedCategory = null;
  }

  resetForm(): void {
    this.category = this.initCategory();
  }
}
