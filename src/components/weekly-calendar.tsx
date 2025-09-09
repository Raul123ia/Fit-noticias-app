
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Event, ImportantDate } from '@/lib/types';
import { 
  startOfWeek, 
  addDays, 
  format, 
  isSameDay, 
  parse, 
  isWithinInterval, 
  startOfDay,
  isToday
} from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

function parseDate(dateString: string): Date {
    return parse(dateString, 'yyyy-MM-dd', new Date());
}

interface WeeklyCalendarProps {
    events: Event[];
    importantDates: ImportantDate[];
}

export default function WeeklyCalendar({ events, importantDates }: WeeklyCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  // Ensure this runs only on the client to avoid hydration mismatch
  useEffect(() => {
    setSelectedDate(new Date());
  }, []);

  const weekDays = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    return Array.from({ length: 5 }).map((_, i) => addDays(start, i));
  }, []);

  const { allItemsByDate } = useMemo(() => {
    const itemsMap = new Map<number, { events: Event[], dates: ImportantDate[] }>();
    
    events.forEach(event => {
      const start = parseDate(event.startDate);
      const end = event.endDate ? parseDate(event.endDate) : start;
      let currentDate = start;
      while (currentDate <= end) {
        const dayKey = startOfDay(currentDate).getTime();
        if (!itemsMap.has(dayKey)) itemsMap.set(dayKey, { events: [], dates: [] });
        itemsMap.get(dayKey)!.events.push(event);
        currentDate = addDays(currentDate, 1);
      }
    });

    importantDates.forEach(date => {
      const dayKey = parseDate(date.startDate).getTime();
      if (!itemsMap.has(dayKey)) itemsMap.set(dayKey, { events: [], dates: [] });
      itemsMap.get(dayKey)!.dates.push(date);
    });

    return { allItemsByDate: itemsMap };
  }, [events, importantDates]);

  const selectedItems = selectedDate ? (allItemsByDate.get(startOfDay(selectedDate).getTime()) || { events: [], dates: [] }) : { events: [], dates: [] };

  if (!selectedDate) {
    return <Skeleton className="h-48 w-full" />
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-2">
                 <h3 className="font-semibold">{format(selectedDate, 'MMMM yyyy', { locale: es })}</h3>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {weekDays.map(day => {
                const dayItems = allItemsByDate.get(startOfDay(day).getTime());
                const hasEvent = dayItems && dayItems.events.length > 0;
                const hasDate = dayItems && dayItems.dates.length > 0;

                return (
                  <Button
                    key={day.toString()}
                    variant="outline"
                    className={cn("h-auto flex flex-col items-center justify-center p-2 gap-1.5",
                      isSameDay(day, selectedDate) && "bg-accent",
                      isToday(day) && "border-primary"
                    )}
                    onClick={() => setSelectedDate(day)}
                  >
                    <span className="text-xs uppercase text-muted-foreground">{format(day, 'EEE', { locale: es })}</span>
                    <span className="font-bold text-lg">{format(day, 'd')}</span>
                    <div className="flex gap-1.5">
                        {hasEvent && <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>}
                        {hasDate && <div className="w-1.5 h-1.5 rounded-full bg-secondary"></div>}
                    </div>
                  </Button>
                )
              })}
            </div>
          </div>
          <div className="space-y-4">
             <h3 className="font-semibold">
                Actividad para {format(selectedDate, "do 'de' MMMM", { locale: es })}
             </h3>
             {selectedItems.events.length > 0 || selectedItems.dates.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {selectedItems.events.map(event => (
                      <Link key={event.id} href={`/events/${event.id}`} className="block">
                         <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                            <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0"></div>
                            <div>
                                <p className="font-medium text-sm leading-tight">{event.title}</p>
                                <p className="text-xs text-muted-foreground">{event.time} - {event.location}</p>
                            </div>
                         </div>
                      </Link>
                    ))}
                    {selectedItems.dates.map(date => (
                      <Link key={date.id} href={`/dates`} className="block">
                         <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                            <div className="w-2 h-2 rounded-full bg-secondary mt-1.5 shrink-0"></div>
                             <div>
                                <p className="font-medium text-sm leading-tight">{date.title}</p>
                            </div>
                         </div>
                      </Link>
                    ))}
                </div>
             ) : (
                <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed">
                    <p className="text-sm text-muted-foreground">No hay actividad para este día.</p>
                </div>
             )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
