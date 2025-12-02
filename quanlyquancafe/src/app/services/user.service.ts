import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'https://localhost:7132/api/user';

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };

  constructor(private http: HttpClient) {}

  getAll(): Observable<User[]> {
    return this.http
      .get<User[]>(this.apiUrl)
      .pipe(retry(2), catchError(this.handleError));
  }

  getById(id: number): Observable<User> {
    return this.http
      .get<User>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(user: User): Observable<User> {
    return this.http
      .post<User>(`${this.apiUrl}/register`, user, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  update(id: number, user: User): Observable<User> {
    return this.http
      .put<User>(`${this.apiUrl}/${id}`, user, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  search(keyword: string): Observable<User[]> {
    return this.http
      .get<User[]>(
        `${this.apiUrl}/search?keyword=${encodeURIComponent(keyword)}`
      )
      .pipe(catchError(this.handleError));
  }

  getByRole(role: string): Observable<User[]> {
    return this.http
      .get<User[]>(`${this.apiUrl}/role/${role}`)
      .pipe(catchError(this.handleError));
  }

  updateRole(id: number, role: string): Observable<void> {
    return this.http
      .patch<void>(`${this.apiUrl}/${id}/role`, { role }, this.httpOptions)
      .pipe(catchError(this.handleError));
  }

  checkUsername(username: string): Observable<boolean> {
    return this.http
      .get<boolean>(
        `${this.apiUrl}/check-username?username=${encodeURIComponent(username)}`
      )
      .pipe(catchError(this.handleError));
  }

  checkPhone(phone: string): Observable<boolean> {
    return this.http
      .get<boolean>(
        `${this.apiUrl}/check-phone?phone=${encodeURIComponent(phone)}`
      )
      .pipe(catchError(this.handleError));
  }

  getStatistics(): Observable<any> {
    return this.http
      .get<any>(`${this.apiUrl}/statistics`)

      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Có lỗi xảy ra khi kết nối với server';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Lỗi: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Dữ liệu không hợp lệ';
          break;
        case 401:
          errorMessage = 'Không có quyền truy cập';
          break;
        case 403:
          errorMessage = 'Truy cập bị từ chối';
          break;
        case 404:
          errorMessage = 'Không tìm thấy dữ liệu';
          break;
        case 409:
          errorMessage = 'Dữ liệu đã tồn tại';
          break;
        case 500:
          errorMessage = 'Lỗi server nội bộ';
          break;
        case 0:
          errorMessage = 'Không thể kết nối với server';
          break;
        default:
          errorMessage = `Lỗi ${error.status}: ${
            error.error?.message || error.message
          }`;
      }
    }

    console.error('UserService Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  validateUser(user: User, isCreate: boolean): string[] {
    const errors: string[] = [];

    if (!user.userName || user.userName.trim().length === 0) {
      errors.push('Tên đăng nhập không được để trống');
    } else if (user.userName.length < 3) {
      errors.push('Tên đăng nhập phải có ít nhất 3 ký tự');
    }

    if (!user.fullName || user.fullName.trim().length === 0) {
      errors.push('Họ tên không được để trống');
    } else if (user.fullName.length > 100) {
      errors.push('Họ tên không được vượt quá 100 ký tự');
    }

    if (!user.phone || user.phone.trim().length === 0) {
      errors.push('Số điện thoại không được để trống');
    } else if (!/^[0-9]{10,11}$/.test(user.phone.replace(/\s/g, ''))) {
      errors.push('Số điện thoại phải có 10-11 chữ số');
    }

    if (isCreate) {
      if (!user.password || user.password.trim().length === 0) {
        errors.push('Mật khẩu không được để trống khi tạo mới');
      } else if (user.password.length < 6) {
        errors.push('Mật khẩu phải có ít nhất 6 ký tự');
      }
    } else if (
      user.password &&
      user.password.trim().length > 0 &&
      user.password.length < 6
    ) {
      errors.push('Mật khẩu phải có ít nhất 6 ký tự');
    }

    if (!user.role) {
      errors.push('Vai trò không được để trống');
    } else if (!['admin', 'staff', 'customer'].includes(user.role)) {
      errors.push('Vai trò không hợp lệ');
    }

    return errors;
  }
}
