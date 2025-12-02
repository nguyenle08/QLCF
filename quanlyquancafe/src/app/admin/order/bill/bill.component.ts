import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Order } from '../../../models/order';
import { Product } from '../../../models/product';

import { ProductService } from '../../../services/product.service';
import { OrderUtilsService } from '../../../services/order-utils.service';

@Component({
  selector: 'app-bill',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bill.component.html',
  styleUrls: ['./bill.component.scss'],
})
export class BillComponent implements OnChanges {
  @Input() order: Order | null = null;
  products: Product[] = [];

  constructor(
    private productService: ProductService,
    private orderUtils: OrderUtilsService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['order'] && this.order) {
      this.loadProducts();
    }
  }

  loadProducts(): void {
    this.productService.getAll().subscribe((products) => {
      this.products = products || [];
    });
  }

  getProductName(productId: number): string {
    return this.orderUtils.getProductName(this.products, productId);
  }

  calculateTotal(order: Order | null): number {
    return this.orderUtils.calculateTotal(order);
  }
}
