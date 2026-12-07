export interface Member {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  created_at: string;
}
export interface MemberInput {
  name: string;
  email: string;
  phone?: string;
}
