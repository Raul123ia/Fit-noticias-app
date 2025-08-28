'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { events } from '@/lib/data';
import type { Event } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin } from 'lucide-react';
import {addDays, parseISO, isWithinInterval, format} from 'date-fns';
import { es } from 'date-fns/locale';

export default function EventCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const eventDates = useMemo(() => {
    const dates = new Set<string>();
    events.forEach(event => {
      const start = parseISO(event.startDate);
      const end = event.endDate ? parseISO(event.endDate) : start;
      let currentDate = start;
      while (currentDate <= end) {
        dates.add(format(currentDate, 'yyyy-MM-dd'));
        currentDate = addDays(currentDate, 1);
      }
    });
    return Array.from(dates).map(d => parseISO(d));
  }, []);

  const selectedEvents = useMemo(() => {
    if (!date) return [];
    
    return events.filter(event => {
      const selectedDate = date;
      const eventStart = parseISO(event.startDate);
      const eventEnd = event.endDate ? parseISO(event.endDate) : eventStart;

      return isWithinInterval(selectedDate, { start: eventStart, end: eventEnd });
    });
  }, [date]);

  const modifiers = {
    highlighted: eventDates,
  };

  const modifiersStyles = {
    highlighted: {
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
        </CardContent>
      </Card>
      <div className="space-y-4">
        <h2 className="text-xl font-bold">
          Eventos para {date ? format(date, 'do \'de\' MMMM', { locale: es }) : 'el día seleccionado'}
        </h2>
        {selectedEvents.length > 0 ? (
          <div className="space-y-4">
            {selectedEvents.map(event => (
              <Link key={event.id} href={`/events/${event.id}`} className="block">
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">{event.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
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
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed">
            <p className="text-muted-foreground">No hay eventos para este día.</p>
          </div>
        )}
      </div>
    </div>
  );
}
