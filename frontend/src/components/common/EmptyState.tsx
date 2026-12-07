import { Inbox } from 'lucide-react';
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-input p-8 text-center text-muted">
      <Inbox aria-hidden className="mx-auto mb-2 size-8" />
      <p>{message}</p>
    </div>
  );
}
