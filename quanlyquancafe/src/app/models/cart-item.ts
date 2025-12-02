import { Product } from './product';

export interface CartItem {
  cartItemId: number;
  userId?: number;
  productId: number;
  quantity: number;
  dateAdded: string;
  product: Product; //
}
