export type LoanStatus = 'borrowed' | 'returned' | 'lost';
export interface Loan {
  id: number;
  book_id: number;
  member_id: number;
  status: LoanStatus;
  borrowed_at: string;
  due_at: string;
  returned_at: string | null;
  fine_amount: string | null;
  fine_currency: string | null;
}
export interface LoanRow extends Loan {
  book: { id: number; title: string };
  member: { id: number; name: string };
}
