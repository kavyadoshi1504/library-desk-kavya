import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();
const PERMS = [
  'books.edit',
  'loans.manage',
  'settings.edit',
  'users.manage',
  'audit.view',
  'dashboard.view',
];
const ROLE_PERMS: Record<string, string[]> = {
  admin: PERMS,
  librarian: ['books.edit', 'loans.manage', 'audit.view', 'dashboard.view'],
  member: [],
};
const SETTINGS: Record<string, string> = {
  loan_days: '14',
  fine_per_day: '0.50',
  fine_currency: 'INR',
  max_loans_per_member: '3',
  max_login_failures: '5',
  lockout_minutes: '15',
  session_hours: '8',
  openlibrary_timeout_ms: '3000',
  openlibrary_retries: '3',
  openlibrary_backoff_ms: '200',
  cover_max_bytes: '2097152',
  export_max_rows: '5000',
};
const CATEGORIES = ['Fiction', 'Science', 'History', 'Technology', 'Art'];
async function main() {
  const pw = process.env.SEED_PASSWORD;
  if (!pw) throw new Error('Set SEED_PASSWORD in .env');
  const hash = await bcrypt.hash(pw, 10);
  const roles: Record<string, number> = {};
  for (const name of Object.keys(ROLE_PERMS)) {
    roles[name] = (
      await prisma.role.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    ).id;
  }
  for (const key of PERMS) {
    const p = await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key },
    });
    for (const [role, keys] of Object.entries(ROLE_PERMS)) {
      if (!keys.includes(key)) continue;
      const ids = { roleId: roles[role], permissionId: p.id };
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: ids },
        update: {},
        create: ids,
      });
    }
  }
  await prisma.setting.createMany({
    data: Object.entries(SETTINGS).map(([key, value]) => ({
      key,
      value,
      version: 1,
    })),
    skipDuplicates: true,
  });
  const ensureUser = async (email: string, role: string, memberId?: number) => {
    const found = await prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
    if (!found)
      await prisma.user.create({
        data: { email, passwordHash: hash, roleId: roles[role], memberId },
      });
  };
  await ensureUser('admin@library.test', 'admin');
  await ensureUser('librarian@library.test', 'librarian');
  let member = await prisma.member.findFirst({
    where: { email: 'member@library.test', deletedAt: null },
  });
  if (!member)
    member = await prisma.member.create({
      data: { name: 'Demo Member', email: 'member@library.test' },
    });
  await ensureUser('member@library.test', 'member', member.id);
  if ((await prisma.book.count()) === 0) {
    await prisma.book.createMany({
      data: Array.from({ length: 200 }, (_, i) => ({
        title: `Book ${i + 1}`,
        authors: [`Author ${(i % 20) + 1}`],
        category: CATEGORIES[i % CATEGORIES.length],
        totalCopies: 1 + (i % 4),
      })),
    });
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
