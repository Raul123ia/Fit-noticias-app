'use client';

import { Bookmark } from 'lucide-react';
import { useSavedItems } from '@/hooks/use-saved-items';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface ReminderButtonProps {
  itemId: string;
}

export default function ReminderButton({ itemId }: ReminderButtonProps) {
  const { isSaved, toggleSaved, isLoaded } = useSavedItems();
  const saved = isSaved(itemId);

  if (!isLoaded) {
    return <Skeleton className="h-10 w-40 rounded-md" />;
  }

  return (
    <Button
      variant={saved ? 'secondary' : 'default'}
      onClick={() => toggleSaved(itemId)}
      className="shrink-0"
    >
      <Bookmark className={cn('mr-2 h-4 w-4', saved && 'fill-primary text-primary')} />
      {saved ? 'Quitar recordatorio' : 'Recordatorio'}
    </Button>
  );
}
