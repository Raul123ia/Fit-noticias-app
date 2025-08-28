'use client';

import { Bookmark, Calendar } from 'lucide-react';
import type { ImportantDate } from '@/lib/types';
import { useSavedItems } from '@/hooks/use-saved-items';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface DateCardProps {
  date: ImportantDate;
}

export default function DateCard({ date }: DateCardProps) {
  const { isSaved, toggleSaved, isLoaded } = useSavedItems();
  const saved = isSaved(date.id);

  return (
    <Card className="flex items-start gap-4 p-4 transition-all hover:shadow-md w-full">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
        <Calendar className="h-6 w-6 text-secondary-foreground" />
      </div>
      <div className="flex-1">
        <CardTitle className="text-base font-medium">{date.title}</CardTitle>
        <CardDescription className="mt-1">{date.date}</CardDescription>
        <p className="mt-2 text-sm text-muted-foreground">{date.description}</p>
      </div>
      {!isLoaded ? <Skeleton className="h-8 w-8 rounded-full" /> : 
      <Button
        variant="ghost"
        size="icon"
        onClick={() => toggleSaved(date.id)}
        aria-label={saved ? 'Quitar de guardados' : 'Guardar'}
        disabled={!isLoaded}
        className="shrink-0"
      >
        <Bookmark className={cn('h-5 w-5', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} />
      </Button>
      }
    </Card>
  );
}
