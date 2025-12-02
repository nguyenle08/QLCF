import { Injectable } from '@angular/core';
import { Product } from '../models/product';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root',
})
export class OrderUtilsService {
  getProductName(products: Product[], productId: number): string {
    const product = products.find((p) => p.productId === productId);
    return product ? product.productName : 'Unknown product';
  }

  calculateTotal(order: Order | null): number {
    if (!order?.orderDetails) return 0;
    return order.orderDetails.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }
}
