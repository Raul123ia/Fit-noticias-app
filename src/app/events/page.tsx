import Link from 'next/link';
import { events } from '@/lib/data';
import EventCard from '@/components/event-card';

export default function EventsPage() {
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
