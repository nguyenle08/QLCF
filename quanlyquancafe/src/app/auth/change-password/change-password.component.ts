import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [FormsModule, CommonModule, HttpClientModule],
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css'],
})
export class ChangePasswordComponent implements OnInit {
  oldPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  message: string = '';
  username: string = '';
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private location: Location
  ) {}

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    console.log('currentUser = ', currentUser);

    this.username = currentUser?.userName ?? '';

    console.log('username:', this.username);
    if (!this.username || this.username === 'undefined') {
      this.message = 'Vui lòng đăng nhập để đổi mật khẩu!';
    }
  }

  resetMessage() {
    this.message = '';
  }

  onSubmit() {
    this.message = '';

    if (!this.username) {
      this.message = 'Không xác định được tài khoản!';
      return;
    }
    if (this.oldPassword === this.newPassword) {
      this.message = 'Mật khẩu mới phải khác mật khẩu cũ!';
      return;
    }

    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.message = 'Vui lòng điền đầy đủ thông tin!';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.message = 'Mật khẩu mới và xác nhận không khớp!';
      return;
    }

    if (this.newPassword.length < 6) {
      this.message = 'Mật khẩu mới phải có ít nhất 6 ký tự!';
      return;
    }

    this.isLoading = true;

    this.authService
      .changePassword(this.oldPassword, this.newPassword)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.message = 'Đổi mật khẩu thành công!';
          this.oldPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          setTimeout(() => {
            this.router.navigate(['/login']);
            this.message = '';
          }, 1500);
        },
        error: (err) => {
          this.isLoading = false;
          if (err.error) {
            if (typeof err.error === 'string') {
              this.message = err.error;
            } else if (err.error.message) {
              this.message = err.error.message;
            } else {
              this.message = JSON.stringify(err.error);
            }
          } else {
            this.message = 'Đổi mật khẩu thất bại!';
          }
        },
      });
  }

  goBack() {
    this.location.back();
  }
}
