import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Note = { icon: LucideIcon; text: string; tone: 'danger' | 'success' };

// A stat tile: sentence-case label, one large figure, an optional line of context.
// Status (danger/success) always comes with an icon and words, never colour alone.
export function StatTile({
  label,
  hint,
  note,
  children,
}: {
  label: string;
  hint?: string;
  note?: Note;
  children: ReactNode;
}) {
  const Note = note?.icon;
  return (
    <div className="rounded-md border border-border p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2 space-y-1">
        <span className="block text-3xl font-semibold">{children}</span>
        {note && Note && (
          <span className={`flex items-center gap-1 text-sm font-medium ${note.tone === 'danger' ? 'text-danger' : 'text-success'}`}>
            <Note aria-hidden className="size-4" />
            {note.text}
          </span>
        )}
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </dd>
    </div>
  );
}