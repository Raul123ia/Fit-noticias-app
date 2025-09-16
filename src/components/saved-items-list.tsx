
'use client';

import { useSavedItems } from '@/hooks/use-saved-items';
import { useEventAttendance } from '@/hooks/use-event-attendance';
import { useNews, useEvents, useImportantDates } from '@/hooks/use-firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NewsCard from './news-card';
import EventCard from './event-card';
import DateCard from './date-card';
import { Bookmark, CheckCircle, Loader2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Separator } from './ui/separator';

export default function SavedItemsList() {
  const { savedIds, isLoaded: savedItemsLoaded } = useSavedItems();
  const { attendingIds, isLoaded: attendanceLoaded } = useEventAttendance();
  
  const { news, loading: newsLoading } = useNews();
  const { events, loading: eventsLoading } = useEvents();
  const { importantDates, loading: datesLoading } = useImportantDates();

  const isLoaded = savedItemsLoaded && attendanceLoaded && !newsLoading && !eventsLoading && !datesLoading;

  const savedNews = news.filter(item => savedIds.includes(item.id));
  const savedDates = importantDates.filter(item => savedIds.includes(item.id));
  
  const attendingEvents = events.filter(item => attendingIds.has(item.id));
  // Interested events are those saved but not being attended
  const interestedEvents = events.filter(item => savedIds.includes(item.id) && !attendingIds.has(item.id));
  
  const savedEventsCount = attendingEvents.length + interestedEvents.length;
  
  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }
  
  const noItemsSaved = savedNews.length === 0 && savedEventsCount === 0 && savedDates.length === 0;

  if (noItemsSaved) {
    return (
        <div className="flex h-[60vh] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card text-center">
            <Bookmark className="h-16 w-16 text-muted-foreground" />
            <h2 className="mt-6 text-2xl font-bold">No has guardado nada todavía</h2>
            <p className="text-muted-foreground mt-2">Explora la app y guarda noticias, eventos o fechas para verlos aquí.</p>
        </div>
    );
  }

  return (
    <Tabs defaultValue="news" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="news">Noticias ({savedNews.length})</TabsTrigger>
        <TabsTrigger value="events">Eventos ({savedEventsCount})</TabsTrigger>
        <TabsTrigger value="dates">Fechas ({savedDates.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="news" className="mt-6">
        {savedNews.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedNews.map(item => <NewsCard key={item.id} article={item} />)}
          </div>
        ) : <p className="py-10 text-center text-muted-foreground">No hay noticias guardadas.</p>}
      </TabsContent>
      <TabsContent value="events" className="mt-6">
        {savedEventsCount > 0 ? (
          <div className="space-y-8">
            {attendingEvents.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-4 flex items-center gap-2">
                  <CheckCircle className="h-6 w-6 text-primary" />
                  Eventos a los que Asistirás
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {attendingEvents.map(item => <EventCard key={item.id} event={item} />)}
                </div>
              </div>
            )}
            
            {attendingEvents.length > 0 && interestedEvents.length > 0 && <Separator />}

            {interestedEvents.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-4 flex items-center gap-2">
                   <Bookmark className="h-6 w-6 text-primary" />
                  Eventos que te Interesan
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {interestedEvents.map(item => <EventCard key={item.id} event={item} />)}
                </div>
              </div>
            )}
          </div>
        ) : <p className="py-10 text-center text-muted-foreground">No hay eventos guardados.</p>}
      </TabsContent>
      <TabsContent value="dates" className="mt-6">
        {savedDates.length > 0 ? (
          <div className="mx-auto grid max-w-3xl gap-4">
            {savedDates.map(item => <DateCard key={item.id} date={item} />)}
          </div>
        ) : <p className="py-10 text-center text-muted-foreground">No hay fechas guardadas.</p>}
      </TabsContent>
    </Tabs>
  );
}
