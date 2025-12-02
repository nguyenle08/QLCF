import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, CommonModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  userName = '';
  phone = '';
  newPassword = '';
  confirmPassword = '';
  isLoading = false;
  message: string | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.message = null;

    if (
      !this.userName ||
      !this.phone ||
      !this.newPassword ||
      !this.confirmPassword
    ) {
      this.message = 'Vui lòng điền đầy đủ thông tin';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.message = 'Mật khẩu xác nhận không khớp';
      return;
    }

    this.isLoading = true;
    this.authService
      .resetPassword(this.userName, this.phone, this.newPassword)
      .subscribe({
        next: () => {
          this.message = 'Đặt lại mật khẩu thành công';
          this.isLoading = false;
        },
        error: (err) => {
          if (err.status === 400 || err.status === 404) {
            this.message =
              typeof err.error === 'string'
                ? err.error
                : err.error?.message || 'Thông tin không chính xác';
          } else {
            this.message = 'Có lỗi xảy ra. Vui lòng thử lại.';
          }
          this.isLoading = false;
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/login']);
  }
}
