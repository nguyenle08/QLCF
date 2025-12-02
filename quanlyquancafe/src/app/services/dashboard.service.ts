import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private apiUrl = 'https://localhost:7132/api/Dashboard';

  constructor(private http: HttpClient) {}

  getSummary(status?: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/summary`, {
      params: status ? { status } : {},
    });
  }

  getTopProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/top-products`);
  }
  getDashboardData(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}`);
  }

  getMonthlyRevenue(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/monthly-revenue`);
  }
}
