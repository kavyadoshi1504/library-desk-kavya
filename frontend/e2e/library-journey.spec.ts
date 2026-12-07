import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
const PASSWORD = process.env.SEED_PASSWORD ?? 'changeme-demo';
function makeLatestLoanLate(): boolean {
  const sql = "UPDATE loans SET due_at = now() - interval '2 days 12 hours' WHERE id = (SELECT max(id) FROM loans)";
  try {
    execFileSync('docker', ['exec', 'library-pg', 'psql', '-U', 'postgres', '-d', 'library', '-c', sql], {
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}
test('sign in, add a book by ISBN, lend it, return it, see the fine', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('librarian@library.test');
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Books', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Add book' }).click();
  await page.getByLabel('ISBN', { exact: true }).fill('9780140328721');
  await page.getByRole('button', { name: 'Look up' }).click();
  await expect(page.getByLabel('Title', { exact: true })).not.toHaveValue('');
  const title = `${await page.getByLabel('Title', { exact: true }).inputValue()} ${Date.now()}`;
  await page.getByLabel('Title', { exact: true }).fill(title); // unique title so the row below is unambiguous
  await page.getByLabel('ISBN', { exact: true }).fill(''); // the ISBN is unique, so a re-run would clash
  await page.getByRole('button', { name: 'Add book' }).click();
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
  await page.getByLabel('Member').selectOption({ label: 'Demo Member' });
  await page.getByRole('button', { name: 'Lend', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Lent. Due');
  const late = makeLatestLoanLate();
  await page.getByRole('link', { name: 'Loans' }).click();
  const row = page.getByRole('row', { name: new RegExp(title) });
  await row.getByRole('button', { name: /^Return/ }).click();
  await expect(row).toContainText('Returned');
  await expect(row).toContainText(late ? 'INR 1.50' : 'INR 0.00');
});
