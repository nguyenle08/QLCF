import { Component, OnInit, HostListener } from '@angular/core';
import { NgForm } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  user: User = this.initUser();
  selectedUser: User | null = null;
  selectedUserDetail: User | null = null;
  searchTerm: string = '';
  showCreateForm = false;
  showEditForm = false;
  isSubmitting = false;
  isLoading = false;
  roleOptions = [
    { value: 'admin', label: 'Quản trị viên' },
    { value: 'staff', label: 'Nhân viên' },
    { value: 'customer', label: 'Khách hàng' },
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.getAllUsers();
  }

  initUser(): User {
    return {
      userId: 0,
      userName: '',
      fullName: '',
      phone: '',
      password: '',
      role: undefined,
    };
  }

  getAllUsers(): void {
    this.isLoading = true;
    this.userService.getAll().subscribe({
      next: (data) => {
        this.users = data;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err) => {
        alert(`Lỗi khi tải dữ liệu người dùng: ${err.message}`);
        this.isLoading = false;
      },
    });
  }

  applyFilters(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredUsers = this.users.filter(
      (u) =>
        u.fullName?.toLowerCase().includes(term) ||
        u.phone?.toLowerCase().includes(term) ||
        u.userName?.toLowerCase().includes(term)
    );
  }

  trackByUserId(index: number, user: User): number {
    return user.userId;
  }

  getRoleClass(role: string | undefined): string {
    if (!role) return 'role-undefined';
    switch (role.toLowerCase()) {
      case 'admin':
        return 'admin';
      case 'staff':
        return 'staff';
      case 'customer':
        return 'customer';
      default:
        return 'user';
    }
  }

  getRoleDisplay(role: string | undefined): string {
    return (
      this.roleOptions.find((r) => r.value === role)?.label || 'Không xác định'
    );
  }

  resetForm(form?: NgForm): void {
    if (form) {
      form.resetForm();
    }
    this.user = this.initUser();
    this.selectedUser = null;
    this.showCreateForm = false;
    this.showEditForm = false;
  }

  onCreateUser(form: NgForm): void {
    if (form.invalid) {
      alert('Vui lòng điền đầy đủ thông tin hợp lệ');
      return;
    }

    const errors = this.userService.validateUser(this.user, true);
    if (errors.length > 0) {
      alert(errors.join('\n'));
      return;
    }

    this.isSubmitting = true;

    this.userService.create(this.user).subscribe({
      next: () => {
        alert('Thêm người dùng thành công!');
        this.getAllUsers();
        this.resetForm(form);
        this.isSubmitting = false;
      },
      error: (err) => {
        alert(`Lỗi: ${err.message}`);
        this.isSubmitting = false;
      },
    });
  }

  onEditUser(form: NgForm): void {
    if (form.invalid) {
      alert('Vui lòng điền đầy đủ thông tin hợp lệ');
      return;
    }

    const editUser = { ...this.user };
    delete editUser.password;

    const errors = this.userService.validateUser(editUser, false);
    if (errors.length > 0) {
      alert(errors.join('\n'));
      return;
    }

    this.isSubmitting = true;

    this.userService.update(this.user.userId, editUser).subscribe({
      next: () => {
        alert('Cập nhật người dùng thành công!');
        this.getAllUsers();
        this.resetForm(form);
        this.isSubmitting = false;
      },
      error: (err) => {
        alert(`Lỗi: ${err.message}`);
        this.isSubmitting = false;
      },
    });
  }

  editUser(user: User): void {
    this.user = { ...user, password: '' };
    this.showEditForm = true;
    this.showCreateForm = false;
  }

  deleteUser(user: User): void {
    if (!confirm(`Xác nhận xóa người dùng ${user.fullName}?`)) {
      return;
    }

    this.userService.delete(user.userId).subscribe({
      next: () => {
        alert('Xóa người dùng thành công!');
        this.getAllUsers();
        if (this.selectedUser?.userId === user.userId) {
          this.resetForm();
        }
        if (this.selectedUserDetail?.userId === user.userId) {
          this.closeUserDetail();
        }
      },
      error: (err) => {
        alert(`Xóa người dùng thất bại: ${err.message}`);
      },
    });
  }

  addNewUser(): void {
    this.resetForm();
    this.showCreateForm = true;
    this.showEditForm = false;
  }

  viewUser(user: User): void {
    this.selectedUserDetail = { ...user };
    console.log('Viewing user details:', this.selectedUserDetail);
  }

  closeUserDetail(): void {
    this.selectedUserDetail = null;
  }

  editUserFromDetail(): void {
    if (this.selectedUserDetail) {
      this.editUser(this.selectedUserDetail);
      this.closeUserDetail();
    }
  }

  onPopupClick(event: Event): void {
    if ((event.target as HTMLElement).classList.contains('detail-popup')) {
      this.closeUserDetail();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (this.selectedUserDetail) {
      this.closeUserDetail();
    }
  }

  get showAnyForm(): boolean {
    return this.showCreateForm || this.showEditForm;
  }
}
