'use client';

import Image from 'next/image';
import { Bookmark, Calendar, Clock, MapPin } from 'lucide-react';
import type { Event } from '@/lib/types';
import { useSavedItems } from '@/hooks/use-saved-items';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const { isSaved, toggleSaved, isLoaded } = useSavedItems();
  const saved = isSaved(event.id);

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            data-ai-hint="event photo"
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <CardTitle className="mb-2 text-lg font-semibold leading-snug">{event.title}</CardTitle>
        <CardDescription className="mb-4 line-clamp-2">{event.description}</CardDescription>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>{event.location}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-end p-4 pt-0">
      {!isLoaded ? <Skeleton className="h-8 w-8 rounded-full" /> : 
        <Button
          variant="ghost"
          size="icon"
          onClick={() => toggleSaved(event.id)}
          aria-label={saved ? 'Quitar de guardados' : 'Guardar'}
          disabled={!isLoaded}
        >
          <Bookmark className={cn('h-5 w-5', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} />
        </Button>
      }
      </CardFooter>
    </Card>
  );
}
