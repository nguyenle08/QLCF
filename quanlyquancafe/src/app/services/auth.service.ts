import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { User } from '../models/user';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, tap, catchError } from 'rxjs/operators';
import { CartService } from '../services/cart.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'https://localhost:7132/api/user';
  private cartService!: CartService;

  // Trạng thái đăng nhập và người dùng hiện tại
  private loggedIn = new BehaviorSubject<boolean>(
    !!localStorage.getItem('token')
  );
  private usernameSubject = new BehaviorSubject<string | null>(
    this.getStoredUsername()
  );
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getStoredUser()
  );
  public user$ = this.currentUserSubject.asObservable();
  private currentUserId: number | null = this.getStoredUserId();

  constructor(private http: HttpClient, private injector: Injector) {}

  // Helper - Truy xuất CartService qua Injector để tránh vòng lặp DI
  private getCartService(): CartService {
    if (!this.cartService) {
      this.cartService = this.injector.get(CartService);
    }
    return this.cartService;
  }

  // Truy xuất thông tin user/token từ localStorage
  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  private getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    try {
      const user = JSON.parse(userStr);
      if (user && user.userName && !user.username) {
        user.username = user.userName; // Chuẩn hóa key
      }
      return user;
    } catch {
      return null;
    }
  }

  private getStoredUsername(): string | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      return user.username || null;
    } catch {
      return null;
    }
  }

  private getStoredUserId(): number | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    try {
      const user = JSON.parse(userStr);
      const id = user.userId || user.UserID || null;
      return typeof id === 'number' ? id : parseInt(id) || null;
    } catch {
      return null;
    }
  }

  private hasValidToken(): boolean {
    const token = this.getToken();
    return !!token;
  }

  public get isLoggedIn$(): Observable<boolean> {
    return this.loggedIn.asObservable();
  }

  isLoggedIn(): boolean {
    return this.loggedIn.value;
  }

  getLoggedInObservable(): Observable<boolean> {
    return this.loggedIn.asObservable();
  }

  getUsernameObservable(): Observable<string | null> {
    return this.usernameSubject.asObservable();
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getUserId(): number | null {
    return this.currentUserId ?? this.getCurrentUser()?.userId ?? null;
  }

  setUsername(username: string | null): void {
    this.usernameSubject.next(username);
  }

  saveLoginData(token: string, user: any): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.loggedIn.next(true);
    this.usernameSubject.next(user.username || null);
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  isCustomer(): boolean {
    return this.getRole() === 'customer';
  }

  isStaff(): boolean {
    return this.getRole() === 'staff';
  }

  isAdmin(): boolean {
    return this.getRole() === 'admin';
  }

  register(user: any): Observable<any> {
    const payload = {
      username: user.username?.trim(),
      password: user.password,
      fullName: user.fullName?.trim(),
      phone: user.phone?.trim(),
      role: 'customer',
    };

    return this.http.post(`${this.apiUrl}/register`, payload).pipe(
      tap(() => console.log('Đăng ký thành công')),
      catchError((error) => {
        console.error('Đăng ký lỗi:', error);
        return throwError(() => error);
      })
    );
  }

  login(username: string, password: string): Observable<User> {
    return this.http
      .post<any>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        map((response) => {
          if (!response || !response.token || !response.user) {
            throw new Error('Đăng nhập thất bại, dữ liệu không hợp lệ');
          }
          return response;
        }),
        tap(({ token, user }) => {
          user.username = user.userName || user.username || '';
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          localStorage.setItem('username', user.username || '');
          localStorage.setItem('role', user.role || '');
          localStorage.setItem('fullName', user.fullName || '');
          localStorage.setItem('phone', user.phone || '');

          this.currentUserId = user.userId || user.UserID || null;
          this.loggedIn.next(true);
          this.usernameSubject.next(user.username || null);
          this.currentUserSubject.next(user);
        }),
        map(({ user }) => user)
      );
  }

  logout(): void {
    localStorage.clear();
    this.loggedIn.next(false);
    this.usernameSubject.next(null);
    this.currentUserId = null;
    this.currentUserSubject.next(null);

    this.getCartService().setCartItems([]);
  }

  getUserByUsername(username: string): Observable<User | null> {
    const headers = this.buildAuthHeaders();

    return this.http
      .get<User>(`${this.apiUrl}/username/${username}`, { headers })
      .pipe(
        map((user) => {
          if (!user) return null;
          this.currentUserId = user.userId || null;
          return user;
        }),
        catchError((err) => {
          console.error('Lỗi lấy thông tin người dùng:', err);
          return of(null);
        })
      );
  }

  updateUser(id: number, data: any): Observable<any> {
    const headers = this.buildAuthHeaders();

    return this.http
      .put<any>(`${this.apiUrl}/profile/${id}`, data, { headers })
      .pipe(
        tap(() => console.log('Cập nhật user thành công')),
        catchError((err) => {
          console.error('Lỗi cập nhật người dùng:', err);
          return throwError(() => err);
        })
      );
  }

  changePassword(oldPassword: string, newPassword: string): Observable<any> {
    const headers = this.buildAuthHeaders();
    const body = { oldPassword, newPassword };

    return this.http.post(`${this.apiUrl}/change-password`, body, {
      headers,
      responseType: 'json',
    });
  }
  resetPassword(
    userName: string,
    phone: string,
    newPassword: string
  ): Observable<any> {
    const body = { userName, phone, newPassword };

    return this.http.post(`${this.apiUrl}/reset-password`, body, {
      responseType: 'json',
    });
  }

  getAll(): Observable<User[]> {
    const headers = this.buildAuthHeaders();

    return this.http.get<User[]>(this.apiUrl, { headers }).pipe(
      catchError((error) => {
        console.error('Lỗi khi lấy danh sách người dùng:', error);
        return throwError(() => error);
      })
    );
  }
  private buildAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }
}
