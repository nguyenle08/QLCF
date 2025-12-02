import { Component, OnInit } from '@angular/core';
import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation';
import { Location } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { NgxPaginationModule } from 'ngx-pagination';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reservation-management',
  standalone: true,
  imports: [CommonModule, FormsModule, NgxPaginationModule],
  templateUrl: './reservation-management.component.html',
  styleUrls: ['./reservation-management.component.css'],
})
export class ReservationManagementComponent implements OnInit {
  showForm = false;
  reservations: Reservation[] = [];
  errorMessage: string = '';
  isStaffOrAdmin: boolean = false;
  searchText: string = '';
  filterStatus: string = '';
  page: number = 1;
  processingReservations: { [id: number]: boolean } = {};

  constructor(
    private reservationService: ReservationService,
    private location: Location,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const role = this.authService.getRole();
    this.isStaffOrAdmin = role === 'admin' || role === 'staff';

    if (!this.isStaffOrAdmin) {
      this.errorMessage = 'Bạn không có quyền truy cập trang này.';
      this.reservations = [];
      return;
    }

    this.loadReservations();
  }

  private formatTime(time: string | Date | undefined): string {
    if (!time) return '18:00:00';
    if (typeof time === 'string') return time;
    if (time instanceof Date) {
      const h = time.getHours().toString().padStart(2, '0');
      const m = time.getMinutes().toString().padStart(2, '0');
      const s = time.getSeconds().toString().padStart(2, '0');
      return `${h}:${m}:${s}`;
    }
    return '18:00:00';
  }

  loadReservations(): void {
    this.reservationService.getReservations().subscribe({
      next: (data) => {
        console.log('🔄 Danh sách sau xác nhận:', data);
        this.reservations = data;
        this.errorMessage = '';
      },
      error: (error) => {
        this.errorMessage =
          'Lỗi khi xác nhận đặt bàn: ' +
          (error?.error?.message || error?.message || error);
        alert(this.errorMessage);
      },
    });
  }

  confirmReservation(id: number) {
    this.processingReservations[id] = true;
    this.reservationService.confirmReservation(id).subscribe({
      next: (res) => {
        console.log('Xác nhận thành công:', res);
        this.loadReservations();
        this.processingReservations[id] = false;
      },
      error: (err) => {
        console.error('Lỗi khi xác nhận đặt bàn:', err);
        this.errorMessage =
          err.status === 401
            ? 'Bạn chưa đăng nhập hoặc không có quyền xác nhận.'
            : err.status === 400
            ? err.error
            : 'Xảy ra lỗi không xác định.';
        this.processingReservations[id] = false;
      },
    });
  }

  deleteReservation(id: number): void {
    this.processingReservations[id] = true;
    if (confirm('Bạn có chắc muốn hủy đặt bàn này?')) {
      this.reservationService.deleteReservation(id).subscribe({
        next: () => {
          this.loadReservations();
          alert('Hủy đặt bàn thành công!');
          this.processingReservations[id] = false;
        },
        error: (error: any) => {
          this.errorMessage =
            'Lỗi khi hủy đặt bàn: ' + (error?.message || error);
          this.processingReservations[id] = false;
        },
      });
    }
  }
  get filteredReservations() {
    return this.reservations.filter((r) => {
      const customerName = r.customerName?.toLowerCase() || '';
      const phoneNumber = r.phoneNumber || '';
      const searchLower = this.searchText.toLowerCase();

      const matchesSearch =
        customerName.includes(searchLower) ||
        phoneNumber.includes(this.searchText);

      const matchesStatus =
        !this.filterStatus || r.status?.toLowerCase() === this.filterStatus;

      return matchesSearch && matchesStatus;
    });
  }

  goBack(): void {
    this.location.back();
  }
}
