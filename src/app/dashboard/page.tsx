
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useNews, useEvents, useImportantDates } from '@/hooks/use-firestore';
import NewsCard from '@/components/news-card';
import EventCard from '@/components/event-card';
import DateCard from '@/components/date-card';
import WeeklyCalendar from '@/components/weekly-calendar';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { news, loading: newsLoading } = useNews();
  const { events, loading: eventsLoading } = useEvents();
  const { importantDates, loading: datesLoading } = useImportantDates();

  const loading = newsLoading || eventsLoading || datesLoading;

  if (loading) {
    return (
        <main className="flex flex-1 flex-col gap-8 p-4 md:p-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-24 w-full" />
        </main>
    );
  }

  const recentNews = news.slice(0, 2);
  const upcomingEvents = events.slice(0, 2);
  const nextDate = importantDates[0];

  return (
    <main className="flex flex-1 flex-col gap-8 p-4 md:p-8">
      
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Actividad de la Semana</h2>
          <Button variant="link" asChild>
            <Link href="/calendar">
              Ver calendario completo <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <WeeklyCalendar events={events} importantDates={importantDates} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Noticias Recientes</h2>
          <Button variant="link" asChild>
            <Link href="/news">
              Ver todas <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {recentNews.map((article) => (
             <Link key={article.id} href={`/news/${article.id}`} className="flex">
                <NewsCard article={article} />
             </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Próximos Eventos</h2>
          <Button variant="link" asChild>
            <Link href="/events">
              Ver todos <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {upcomingEvents.map((event) => (
            <Link key={event.id} href={`/events/${event.id}`} className="flex">
              <EventCard event={event} />
            </Link>
          ))}
        </div>
      </section>
      
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Fecha Importante</h2>
           <Button variant="link" asChild>
            <Link href="/dates">
              Ver todas <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        {nextDate && <DateCard date={nextDate} />}
      </section>

    </main>
  );
}
