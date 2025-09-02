import { notFound } from 'next/navigation';
import Image from 'next/image';
import { events } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar, Clock, MapPin, Users, Bookmark } from 'lucide-react';
import EventAttendance from '@/components/event-attendance';
import ReminderButton from '@/components/reminder-button';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const event = events.find(e => e.id === params.id);

  if (!event) {
    notFound();
  }

  return (
    <main className="flex-1 bg-background py-8 md:py-12">
      <div className="container mx-auto max-w-4xl px-4">
        <Card className="overflow-hidden">
          <CardHeader className="p-0">
            <div className="relative h-64 w-full md:h-96">
              <Image
                src={event.imageUrl}
                alt={event.title}
                fill
                className="object-cover"
                data-ai-hint="event photo"
              />
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 mb-4">
                <CardTitle className="text-3xl font-bold md:text-4xl">{event.title}</CardTitle>
                <div className="ml-auto flex-shrink-0">
                  <ReminderButton itemId={event.id} />
                </div>
            </div>
            
            <div className="mb-6 space-y-3 text-muted-foreground">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5" />
                <span>{event.date}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5" />
                <span>{event.time}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5" />
                <span>{event.location}</span>
              </div>
            </div>

            <CardDescription className="mb-8 text-lg text-foreground/80">
              {event.description}
            </CardDescription>

            <EventAttendance eventId={event.id} initialAttendees={event.attendees || 0} />

          </CardContent>
        </Card>
      </div>
    </main>
  );
}
