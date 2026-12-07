export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
export interface Paging {
  page: number;
  pageSize: number;
}
export interface Me {
  id: number;
  email: string;
  role: string;
  member_id: number | null;
  permission: string[];
}
