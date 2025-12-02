import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, HttpClientModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  username = '';
  password = '';

  errorMessage = '';
  usernameError = '';
  passwordError = '';

  showPassword = false;

  constructor(public authService: AuthService, public router: Router) {
    this.username = localStorage.getItem('savedUsername') || '';
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  validateInputs(): boolean {
    this.usernameError = '';
    this.passwordError = '';

    let isValid = true;

    if (!this.username.trim()) {
      this.usernameError = 'Vui lòng nhập tên đăng nhập.';
      isValid = false;
    }

    if (!this.password.trim()) {
      this.passwordError = 'Vui lòng nhập mật khẩu.';
      isValid = false;
    }

    return isValid;
  }

  onLogin() {
    if (!this.validateInputs()) return;

    this.errorMessage = '';

    this.authService.login(this.username, this.password).subscribe({
      next: (user) => this.onLoginSuccess(user),
      error: () => this.handleLoginError(),
    });
  }

  private onLoginSuccess(user: any) {
    if (!user || !user.userId) {
      this.errorMessage = 'Dữ liệu trả về không hợp lệ.';
      return;
    }

    this.authService.setUsername(user.username || null);

    const role = (user.role || this.authService.getRole())?.toLowerCase();
    {
      this.router.navigate(['/home']);
    }
  }
  private handleLoginError() {
    this.errorMessage = 'Tên đăng nhập hoặc mật khẩu không đúng.';
  }
}
