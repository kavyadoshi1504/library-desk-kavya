import useSWR, { mutate } from 'swr';
import { api, pageQuery, type ApiError } from '@/lib/api';
import type { Paged, Paging } from '@/types/api';
import type { Loan, LoanRow } from '@/types/loan';
export const useLoans = (paging: Paging, initial?: Paged<LoanRow>) =>
  useSWR<Paged<LoanRow>, ApiError>(`/loans?${pageQuery(paging)}`, api.get<Paged<LoanRow>>, {
    fallbackData: initial,
  });
const refreshLoans = () => mutate((key) => typeof key === 'string' && key.startsWith('/loans'));
async function change(request: Promise<Loan>) {
  const loan = await request;
  await refreshLoans();
  return loan;
}
export const lend = (body: { book_id: number; member_id: number }) =>
  change(api.post<Loan>('/loans', body));
export const returnLoan = (id: number) => change(api.post<Loan>(`/loans/${id}/return`));
export const loseLoan = (id: number) => change(api.post<Loan>(`/loans/${id}/lose`));
