import { Table } from './table';

export interface Reservation {
  reservationId?: number;
  userId?: number;
  tableId?: number;
  customerName?: string;
  phoneNumber?: string;
  reservationDate?: Date;
  reservationTime?: string;
  guest?: number;
  notes?: string;
  status?: 'pending' | 'confirmed' | 'cancelled' | string;
  table?: Table;
}
