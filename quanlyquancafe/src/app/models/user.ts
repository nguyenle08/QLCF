export interface User {
  userId: number;
  userName: string;
  fullName?: string;
  phone?: string;
  password?: string;
  role?: 'admin' | 'staff' | 'customer';
  address?: string;
  startDate?: string;
}
