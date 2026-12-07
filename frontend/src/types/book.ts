export interface Book {
  id: number;
  isbn: string | null;
  title: string;
  authors: string[];
  category: string | null;
  total_copies: number;
  cover_path: string | null;
  created_at: string;
  updated_at: string;
}
export interface BookInput {
  isbn?: string;
  title: string;
  authors: string[];
  category?: string;
  total_copies?: number;
}
export interface IsbnInfo {
  title: string;
  authors: string[];
}
