export interface Table {
  tableId: number;
  tableName: string;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
}
