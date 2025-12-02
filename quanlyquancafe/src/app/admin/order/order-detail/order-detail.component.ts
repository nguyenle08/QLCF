import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Order } from '../../../models/order';
import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product.service';
import { OrderUtilsService } from '../../../services/order-utils.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss'],
})
export class OrderDetailComponent implements OnChanges {
  @Input() order: Order | null = null;
  @Output() close = new EventEmitter<void>();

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
