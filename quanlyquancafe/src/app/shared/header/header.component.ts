import {
  Component,
  OnInit,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
  inject,
} from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { RouterModule } from '@angular/router';
import { CartComponent } from '../../public/cart/cart.component';
import { CommonModule } from '@angular/common';
import { map, filter } from 'rxjs/operators';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { HostListener, ElementRef } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule, CartComponent, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  @Input() itemCount: number = 0;
  @Output() openCart = new EventEmitter<void>();

  isCartOpen = false;
  dropdownOpen = false;
  loggedInUsername: string | null = null;
  userRole: string | null = null;
  isInDashboard = false;
  isLoggedIn = false;

  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private router = inject(Router);

  private subscriptions: Subscription = new Subscription();

  constructor(private elRef: ElementRef) {}

  ngOnInit() {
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

    this.subscriptions.add(
      this.authService.getUsernameObservable().subscribe((username) => {
        this.loggedInUsername = username;
      })
    );

    this.subscriptions.add(
      this.cartService.cartItems$
        .pipe(map((items) => items.length))
        .subscribe((count) => (this.itemCount = count))
    );

    this.subscriptions.add(
      this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => {
          this.isInDashboard = this.router.url.startsWith('/admin');
        })
    );

    this.isInDashboard = this.router.url.startsWith('/admin');
  }

  toggleCart() {
    this.isCartOpen = !this.isCartOpen;
  }

  closeCart() {
    this.isCartOpen = false;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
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
