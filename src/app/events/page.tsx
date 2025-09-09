
'use client';

import Link from 'next/link';
import { useEvents } from '@/hooks/use-firestore';
import EventCard from '@/components/event-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventsPage() {
  const { events, loading, error } = useEvents();

  if (loading) {
    return (
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Eventos Próximos</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-80 w-full" />
            ))}
            </div>
        </main>
    );
  }

  if (error) {
    return <main className="flex flex-1 items-center justify-center p-4">Error al cargar eventos: {error.message}</main>;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Eventos Próximos</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {events.map((event) => (
            <Link key={event.id} href={`/events/${event.id}`} className="flex">
              <EventCard event={event} />
            </Link>
          ))}
        </div>
      </main>
  );
}
