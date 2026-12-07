export interface Dashboard {
  books: number;
  members: number;
  loans_out: number;
  overdue: number;
  fines_charged: { currency: string; amount: string }[];
}