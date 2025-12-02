import { OrderDetail } from './order-detail';
import { Table } from './table';

export interface Order {
  orderId: string;
  userId?: number;
  tableId?: number;
  orderDate: string | Date;
  status: 'Pending' | 'Processing' | 'Cancelled' | 'Completed';
  paymentMethod?: 'cash' | 'bank';
  isPaid?: boolean;
  note?: string;
  customerName?: string;
  customerPhone?: string;
  orderDetails: OrderDetail[];
  table?: Table;
}
