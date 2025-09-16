
'use client';

import { notFound } from 'next/navigation';
import Image from 'next/image';
import { useEvent } from '@/hooks/use-firestore';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import EventAttendance from '@/components/event-attendance';
import ReminderButton from '@/components/reminder-button';
import { Skeleton } from '@/components/ui/skeleton';
import EventAttendeesList from '@/components/event-attendees-list';
import { use } from 'react';

// The 'params' object is now a Promise. We can use `use` to unwrap it.
// However, since useEvent is a hook, we can pass the promise directly if the hook supports it,
// but it's better to resolve it here to follow the pattern. Let's stick to the recommendation.
// But useEvent is a client hook.
// Let's just pass the id.

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const { id } = params; // This is fine in client components, but the warning suggests a change in how Next passes props.
  const { event, loading, error } = useEvent(id);
  const { userProfile } = useAuth();

  const isAdmin = userProfile?.role === 'admin';

  if (loading) {
    return (
        <main className="flex-1 bg-background py-8 md:py-12">
            <div className="container mx-auto max-w-4xl px-4">
                <Card className="overflow-hidden">
                <Skeleton className="h-64 w-full md:h-96" />
                <CardContent className="p-6 md:p-8">
                    <Skeleton className="h-10 w-3/4 mb-4" />
                    <div className="space-y-3 mb-6">
                        <Skeleton className="h-5 w-1/2" />
                        <Skeleton className="h-5 w-1/3" />
                        <Skeleton className="h-5 w-1/3" />
                    </div>
                    <Skeleton className="h-24 w-full mb-8" />
                    <Skeleton className="h-20 w-full" />
                </CardContent>
                </Card>
            </div>
        </main>
    );
  }

  if (error || !event) {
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

          {isAdmin && (
             <CardFooter className="p-6 md:p-8 pt-0">
                <EventAttendeesList eventId={event.id} />
             </CardFooter>
          )}
        </Card>
      </div>
    </main>
  );
}
