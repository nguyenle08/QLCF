export interface Bill {
  billId: number;
  orderId?: number;
  paymentDate: string; // ISO datetime format
  totalAmount: number;
  paymentMethod: 'cash' | 'bank';
  status: 'Paid' | 'Unpaid';
}
