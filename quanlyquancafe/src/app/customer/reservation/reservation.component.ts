import { Component, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { ReservationService } from '../../services/reservation.service';
import { TableService } from '../../services/table.service';

import { Reservation } from '../../models/reservation';
import { Table } from '../../models/table';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reservation.component.html',
  styleUrls: ['./reservation.component.css'],
})
export class ReservationFormComponent implements OnInit {
  reservationForm!: FormGroup;
  isLoggedIn = false;
  userId: number | null = null;
  userInfo: any;
  minDate: string = '';
  showOnlyHistory: boolean = false;
  myReservations: Reservation[] = [];
  tables: Table[] = [];

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
    private reservationService: ReservationService,
    private tableService: TableService,
    private location: Location,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.minDate = new Date().toISOString().split('T')[0];
    this.route.queryParams.subscribe((params) => {
      if (params['view'] === 'history') {
        this.showOnlyHistory = true;
      }
      this.checkLoginStatus();
    });
  }

  private checkLoginStatus(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    if (!this.isLoggedIn) {
      alert('Vui lòng đăng nhập để đặt bàn!');
      this.router.navigate(['/login']);
      return;
    }
    this.userId = this.authService.getUserId();
    this.userInfo = this.authService.getCurrentUser();
    if (!this.userId || !this.userInfo) {
      alert('Phiên làm việc không hợp lệ, vui lòng đăng nhập lại.');
      this.authService.logout();
      this.router.navigate(['/login']);
      return;
    }
    this.initForm();
    this.loadReservations();
    this.loadTables();
  }

  private initForm(existingReservation?: Reservation): void {
    this.reservationForm = this.fb.group({
      customerName: [
        { value: this.userInfo.fullName || '', disabled: true },
        [Validators.required, Validators.minLength(3)],
      ],
      phoneNumber: [
        { value: this.userInfo.phone || '', disabled: true },
        [Validators.required, Validators.pattern('^[0-9]{10,15}$')],
      ],
      reservationDate: [
        existingReservation?.reservationDate || '',
        [Validators.required, this.dateValidator.bind(this)],
      ],
      reservationTime: [
        existingReservation?.reservationTime || '',
        [Validators.required, this.timeValidator.bind(this)],
      ],
      guest: [
        existingReservation?.guest || 1,
        [Validators.required, Validators.min(1), Validators.max(50)],
      ],
      tableId: [
        existingReservation?.tableId || '',
        [Validators.required, Validators.min(1)],
      ],
      notes: [existingReservation?.notes || ''],
    });
  }

  private timeValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const [hours, minutes] = control.value.split(':').map(Number);
    const timeInMinutes = hours * 60 + minutes;
    if (timeInMinutes < 360 || timeInMinutes > 1320) {
      return {
        timeRange: { min: '06:00', max: '22:00', actual: control.value },
      };
    }
    return null;
  }

  private dateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate < today ? { pastDate: true } : null;
  }

  private hasError(field: string, errorCode: string): boolean {
    return this.reservationForm.get(field)?.hasError(errorCode) || false;
  }

  private resetReservationForm(): void {
    this.reservationForm.reset({
      customerName: this.userInfo.fullName || '',
      phoneNumber: this.userInfo.phone || '',
      reservationDate: '',
      reservationTime: '',
      guest: 1,
      tableId: '',
      notes: '',
    });
    this.reservationForm.get('customerName')?.disable();
    this.reservationForm.get('phoneNumber')?.disable();
  }

  loadTables(): void {
    this.tableService.getTables().subscribe({
      next: (data) =>
        (this.tables = data.filter((t) => t.status === 'available')),
      error: (err) => console.error('Không thể tải danh sách bàn:', err),
    });
  }

  loadReservations(): void {
    if (!this.userId) return;
    this.reservationService.getUserAllReservations(this.userId).subscribe({
      next: (reservations) => {
        this.myReservations = reservations.sort((a, b) => {
          return (
            new Date(b.reservationDate!).getTime() -
            new Date(a.reservationDate!).getTime()
          );
        });
      },
      error: (err) => console.error('Không thể tải lịch sử đặt bàn:', err),
    });
  }

  onSubmit(): void {
    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      const errors = this.getFormErrors();
      alert(
        errors.length > 0
          ? 'Vui lòng sửa các lỗi sau:\n' + errors.join('\n')
          : 'Vui lòng điền đầy đủ và đúng thông tin!'
      );
      return;
    }

    const formValue = this.reservationForm.getRawValue();
    const reservationData = {
      ...formValue,
      userId: this.userId,
      status: 'pending',
    };

    this.reservationService.createReservation(reservationData).subscribe({
      next: () => {
        alert(
          'Đặt bàn thành công! Chúng tôi sẽ xác nhận đơn đặt bàn của bạn trong thời gian sớm nhất.'
        );
        this.loadReservations();
        this.resetReservationForm();
      },
      error: (err) => {
        const msg =
          err?.error?.message ||
          err?.message ||
          'Đặt bàn thất bại, vui lòng thử lại.';
        alert(`${msg}`);
        console.error(err);
      },
    });
  }

  private getFormErrors(): string[] {
    const errors: string[] = [];
    if (this.hasError('reservationDate', 'required'))
      errors.push('- Vui lòng chọn ngày đặt bàn');
    if (this.hasError('reservationDate', 'pastDate'))
      errors.push('- Ngày đặt bàn không được ở quá khứ');
    if (this.hasError('reservationTime', 'required'))
      errors.push('- Vui lòng chọn giờ đặt bàn');
    if (this.hasError('reservationTime', 'timeRange'))
      errors.push('- Giờ đặt bàn phải từ 6:00 sáng đến 10:00 tối');
    if (this.hasError('guest', 'required') || this.hasError('guest', 'min'))
      errors.push('- Số người phải ít nhất là 1');
    if (this.hasError('guest', 'max'))
      errors.push('- Số người không được vượt quá 50');
    if (this.hasError('tableId', 'required'))
      errors.push('- Vui lòng chọn bàn');
    return errors;
  }

  cancelReservation(reservationId: number): void {
    if (
      !confirm(
        'Bạn có chắc muốn hủy đặt bàn này không?\nLưu ý: Sau khi hủy, bạn sẽ không thể khôi phục lại đặt bàn này.'
      )
    )
      return;

    const userId = this.authService.getUserId();
    if (!userId) {
      alert('Không xác định được người dùng. Vui lòng đăng nhập lại.');
      return;
    }

    this.reservationService.cancelReservation(reservationId, userId).subscribe({
      next: () => {
        alert('Hủy đặt bàn thành công');
        this.loadReservations();
      },
      error: (err) => {
        const msg =
          err?.error?.message || 'Hủy đặt bàn thất bại, vui lòng thử lại';
        alert(`${msg}`);
        console.error(err);
      },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'confirmed':
        return 'status-confirmed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'Chờ xác nhận';
      case 'confirmed':
        return 'Đã xác nhận';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  }

  goToHistory(): void {
    this.router.navigate(['/reservation'], {
      queryParams: { view: 'history' },
    });
  }

  goBack(): void {
    this.location.back();
  }

  get customerName(): string {
    return this.reservationForm.get('customerName')?.value || '';
  }

  get phoneNumber(): string {
    return this.reservationForm.get('phoneNumber')?.value || '';
  }

  canCancelReservation(reservation: Reservation): boolean {
    if (reservation.status !== 'pending') return false;
    const reservationDateTime = new Date(
      `${reservation.reservationDate}T${reservation.reservationTime}`
    );
    return reservationDateTime > new Date();
  }
}
