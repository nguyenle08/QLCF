import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  totalUsers: number = 0;
  totalOrders: number = 0;
  totalProducts: number = 0;
  totalRevenue: number = 0;
  maxRevenue: number = 0;

  monthlyRevenueLabels: string[] = [];
  monthlyRevenueData: number[] = [];
  topProducts: any[] = [];

  constructor(private dashboardService: DashboardService) {}

  async ngOnInit(): Promise<void> {
    this.loadDashboard();
    await this.loadDashboardStats();
    await this.loadMonthlyRevenueChart();
  }

  loadDashboard() {
    this.dashboardService.getSummary('Processing').subscribe((data) => {
      this.totalOrders = data.totalOrders;
      this.totalRevenue = data.totalRevenue;
    });

    this.dashboardService.getTopProducts().subscribe((data) => {
      this.topProducts = data;
    });
  }

  async loadDashboardStats() {
    const data = await firstValueFrom(this.dashboardService.getDashboardData());
    this.totalUsers = data.totalUsers;
    this.totalOrders = data.totalOrders;
    this.totalProducts = data.totalProducts;
    this.totalRevenue = data.totalRevenue;
  }

  async loadMonthlyRevenueChart() {
    const data = await firstValueFrom(
      this.dashboardService.getMonthlyRevenue()
    );
    this.monthlyRevenueLabels = data.map((x: any) => x.month);
    this.monthlyRevenueData = data.map((x: any) => x.totalRevenue);
    this.maxRevenue = Math.max(...this.monthlyRevenueData);
  }

  getBarHeight(value: number): number {
    return this.maxRevenue ? (value / this.maxRevenue) * 100 : 0;
  }
}
