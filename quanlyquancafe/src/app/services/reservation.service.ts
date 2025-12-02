import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation } from '../models/reservation';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private apiUrl = 'https://localhost:7132/api/reservation';

  constructor(private http: HttpClient) {}

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  getUserAllReservations(
    userId: number,
    date?: string
  ): Observable<Reservation[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);

    return this.http.get<Reservation[]>(`${this.apiUrl}/user/${userId}`, {
      params,
    });
  }

  createReservation(data: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, data);
  }
  getReservationById(reservationId: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${reservationId}`);
  }

  updateReservation(
    reservationId: number,
    reservation: Reservation
  ): Observable<any> {
    return this.http.put(`${this.apiUrl}/${reservationId}`, reservation);
  }

  cancelReservation(reservationId: number, userId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/cancel/${reservationId}`, userId);
  }

  deleteReservation(reservationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${reservationId}`);
  }

  confirmReservation(reservationId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/confirm/${reservationId}`, {});
  }
}
