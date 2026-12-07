export type StaffRole = 'admin' | 'librarian';

export const STAFF_ROLES: readonly StaffRole[] = ['admin', 'librarian'];

export interface StaffUser {
  id: number;
  email: string;
  role: StaffRole;
  created_at: string;
}

export interface StaffInput {
  email: string;
  password: string;
  role: StaffRole;
}