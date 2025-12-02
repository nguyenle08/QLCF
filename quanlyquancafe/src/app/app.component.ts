import { Component } from '@angular/core';
import { HeaderComponent } from '.././app/shared/header/header.component';
import { HomeComponent } from './public/home/home.component';
import { FooterComponent } from '../app/shared/footer/footer.component';
import { MenuComponent } from './public/menu/menu.component';
import {
  RouterLink,
  RouterLinkActive,
  RouterModule,
  RouterOutlet,
} from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'CafeManagement';
}
