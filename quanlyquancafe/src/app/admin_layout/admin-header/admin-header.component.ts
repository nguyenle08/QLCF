import { CommonModule } from '@angular/common';
import {
  Component,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { HostListener, ElementRef } from '@angular/core';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.scss'],
})
export class AdminHeaderComponent implements OnInit, OnDestroy {
  @Output() sidebarToggle = new EventEmitter<void>();

  isLoggedIn = false;
  loggedInUsername: string | null = null;
  userRole: string | null = null;
  dropdownOpen = false;

  private authService = inject(AuthService);
  private router = inject(Router);
  private subscriptions: Subscription = new Subscription();

  constructor(private elRef: ElementRef) {}

  ngOnInit() {
    // Theo dõi trạng thái đăng nhập
    this.subscriptions.add(
      this.authService.isLoggedIn$.subscribe((loggedIn) => {
        this.isLoggedIn = loggedIn;
        if (!loggedIn) {
          this.loggedInUsername = null;
          this.userRole = null;
        } else {
          this.userRole = this.authService.getRole()?.toLowerCase() || null;
          this.dropdownOpen = false;
        }
      })
    );

    // Lấy tên người dùng
    this.subscriptions.add(
      this.authService.getUsernameObservable().subscribe((username) => {
        this.loggedInUsername = username;
      })
    );
  }

  toggleSidebar() {
    this.sidebarToggle.emit();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/home']);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    const targetElement = event.target as HTMLElement;
    if (!this.elRef.nativeElement.contains(targetElement)) {
      this.dropdownOpen = false;
    }
  }
}
