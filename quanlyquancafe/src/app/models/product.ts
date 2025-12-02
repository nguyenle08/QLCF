import { Category } from './category';

export interface Product {
  productId: number;
  productName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  categoryId?: number;
  category?: Category;
}
