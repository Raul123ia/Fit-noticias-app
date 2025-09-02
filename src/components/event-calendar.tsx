'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { events, importantDates } from '@/lib/data';
import type { Event, ImportantDate } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, Calendar as CalendarIcon, Milestone, CheckCircle } from 'lucide-react';
import {addDays, parse, isWithinInterval, format, startOfDay} from 'date-fns';
import { es } from 'date-fns/locale';
import { useEventAttendance } from '@/hooks/use-event-attendance';
import { cn } from '@/lib/utils';

function parseDate(dateString: string): Date {
    // We assume YYYY-MM-DD format
    return parse(dateString, 'yyyy-MM-dd', new Date());
}

function getDatesInRange(startDate: string, endDate?: string) {
  const start = parseDate(startDate);
  const end = endDate ? parseDate(endDate) : start;
  const dates = [];
  let currentDate = start;
  while (currentDate <= end) {
    dates.push(startOfDay(currentDate));
    currentDate = addDays(currentDate, 1);
  }
  return dates;
}

export default function EventCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { attendingIds, isLoaded } = useEventAttendance();

  const { eventDates, importantDateDates, attendingEventDates } = useMemo(() => {
    const eventDates = new Set<number>();
    const importantDateDates = new Set<number>();
    const attendingEventDates = new Set<number>();

    events.forEach(event => {
      const dates = getDatesInRange(event.startDate, event.endDate);
      const isAttending = attendingIds.has(event.id);
      
      dates.forEach(d => {
        const time = d.getTime();
        if (isAttending) {
            attendingEventDates.add(time);
        } else {
            eventDates.add(time);
        }
      });
    });

    importantDates.forEach(d => {
       importantDateDates.add(parseDate(d.startDate).getTime());
    });
    
    return {
        eventDates: Array.from(eventDates).map(d => new Date(d)),
        importantDateDates: Array.from(importantDateDates).map(d => new Date(d)),
        attendingEventDates: Array.from(attendingEventDates).map(d => new Date(d)),
    };
  }, [attendingIds]);

  const selectedItems = useMemo(() => {
    if (!date) return { selectedEvents: [], selectedDates: [] };
    
    const selectedDate = startOfDay(date);
    
    const selectedEvents = events.filter(event => {
      const eventStart = parseDate(event.startDate);
      const eventEnd = event.endDate ? parseDate(event.endDate) : eventStart;

      return isWithinInterval(selectedDate, { start: startOfDay(eventStart), end: startOfDay(eventEnd) });
    });

    const selectedDates = importantDates.filter(d => {
        return parseDate(d.startDate).getTime() === selectedDate.getTime();
    });

    return { selectedEvents, selectedDates };

  }, [date]);

  const { selectedEvents, selectedDates } = selectedItems;

  const modifiers = {
    event: eventDates,
    importantDate: importantDateDates,
    attending: attendingEventDates,
  };

  const modifiersStyles = {
    event: {
        color: 'hsl(var(--secondary-foreground))',
        backgroundColor: 'hsl(var(--secondary))',
    },
    importantDate: {
        color: 'hsl(var(--primary-foreground))',
        backgroundColor: 'hsl(var(--primary))',
    },
    attending: {
        color: 'hsl(var(--primary-foreground))',
        backgroundColor: 'hsl(var(--primary))',
    },
  };
  
  const footer = date ? (
    <p className="mt-2 text-sm text-center text-muted-foreground">
      Has seleccionado {format(date, 'PPP', { locale: es })}.
    </p>
  ) : (
    <p className="mt-2 text-sm text-center text-muted-foreground">Por favor, selecciona un día.</p>
  );

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardContent className="p-2 md:p-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md"
            locale={es}
            modifiers={modifiers}
            modifiersStyles={modifiersStyles}
            footer={footer}
          />
           <div className="flex justify-center gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-secondary" />
              <span>Eventos Próximos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-primary" />
              <span>Fechas/Eventos Importantes</span>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-4">
        <h2 className="text-xl font-bold">
          Actividad para {date ? format(date, "do 'de' MMMM", { locale: es }) : 'el día seleccionado'}
        </h2>
        {selectedEvents.length > 0 || selectedDates.length > 0 ? (
          <div className="space-y-4">
            {selectedEvents.length > 0 && <h3 className={cn("text-lg font-semibold flex items-center gap-2", attendingIds.has(selectedEvents[0].id) ? 'text-primary' : 'text-secondary')}><CalendarIcon className="h-5 w-5"/>Eventos</h3>}
            {selectedEvents.map(event => (
              <Link key={event.id} href={`/events/${event.id}`} className="block">
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">{event.title}</CardTitle>
                    {isLoaded && attendingIds.has(event.id) && <CheckCircle className="h-5 w-5 text-primary" />}
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm text-muted-foreground">
                     <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}

            {selectedDates.length > 0 && <h3 className="text-lg font-semibold text-primary flex items-center gap-2 mt-4"><Milestone className="h-5 w-5"/>Fechas Importantes</h3>}
             {selectedDates.map(d => (
              <Link key={d.id} href={`/dates`} className="block">
                <Card className="transition-shadow hover:shadow-md">
                   <CardHeader>
                    <CardTitle className="text-base">{d.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{d.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed">
            <p className="text-muted-foreground">No hay actividad para este día.</p>
          </div>
        )}
      </div>
    </div>
  );
}
