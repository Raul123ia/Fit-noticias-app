import Header from '@/components/layout/header';
import { events } from '@/lib/data';
import EventCard from '@/components/event-card';

export default function EventsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header title="Eventos Próximos" />
      <main className="flex-1 p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </main>
    </div>
  );
}
