import { readdirSync, readFileSync, statSync } from 'fs';
import * as path from 'path';
const IGNORE = new Set(['NODE_ENV']); // set by the runtime, not by us
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory()
      ? walk(p)
      : p.endsWith('.ts') && !p.endsWith('.spec.ts')
        ? [p]
        : [];
  });
it('.env.example lists every key the code reads', () => {
  const backend = path.resolve(__dirname, '..');
  const used = new Set<string>();
  for (const f of [
    ...walk(path.join(backend, 'src')),
    ...walk(path.join(backend, 'prisma')),
  ]) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g))
      used.add(m[1]);
    for (const m of text.matchAll(
      /\.get(?:OrThrow)?<[^>]*>\(\s*['"]([A-Z][A-Z0-9_]*)['"]/g,
    ))
      used.add(m[1]);
  }
  const example = readFileSync(
    path.resolve(backend, '..', '.env.example'),
    'utf8',
  );
  const listed = new Set(
    example
      .split('\n')
      .map((l) => l.split('=')[0].trim())
      .filter(Boolean),
  );
  const missing = [...used].filter((k) => !IGNORE.has(k) && !listed.has(k));
  expect(missing).toEqual([]);
});
