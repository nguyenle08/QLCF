import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bill } from '../models/bill';

@Injectable({
  providedIn: 'root',
})
export class BillService {
  private apiUrl = 'https://localhost:7132/api/bills';

  constructor(private http: HttpClient) {}

  getBillByOrderId(orderId: string): Observable<Bill> {
    return this.http.get<Bill>(`${this.apiUrl}/order/${orderId}`);
  }
}
