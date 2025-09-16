'use client';

import { useEventAttendance } from '@/hooks/use-event-attendance';
import { Button } from '@/components/ui/button';
import { Users, Check, Plus, Loader2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { useSavedItems } from '@/hooks/use-saved-items';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

interface EventAttendanceProps {
  eventId: string;
  initialAttendees: number;
}

export default function EventAttendance({ eventId, initialAttendees }: EventAttendanceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isAttending, toggleAttendance, attendeeCount, isLoaded } = useEventAttendance(eventId, initialAttendees);
  const { toggleSaved, isSaved } = useSavedItems();

  const handleToggleAttendance = () => {
    if (!user) {
        toast({
            title: 'Inicia Sesión',
            description: 'Necesitas iniciar sesión para confirmar tu asistencia.',
            variant: 'destructive'
        });
        return;
    }

    const currentlyAttending = isAttending;
    toggleAttendance();
    // If user is now attending and it wasn't saved, save it.
    if (!currentlyAttending && !isSaved(eventId)) {
        toggleSaved(eventId);
    }
  };


  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between rounded-lg border bg-card text-card-foreground p-4">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-muted-foreground" />
        <div>
          <div className="font-bold text-lg">{isLoaded ? attendeeCount : <Skeleton className="h-6 w-12" />}</div>
          <p className="text-sm text-muted-foreground">Asistentes confirmados</p>
        </div>
      </div>
      {!isLoaded ? <Skeleton className="h-10 w-44" /> :
      <Button onClick={handleToggleAttendance} variant={isAttending ? 'secondary' : 'default'} size="lg" disabled={!isLoaded}>
        {isAttending ? (
          <>
            <Check className="mr-2 h-5 w-5" />
            Asistencia Confirmada
          </>
        ) : (
          <>
            <Plus className="mr-2 h-5 w-5" />
            Confirmar Asistencia
          </>
        )}
      </Button>
      }
    </div>
  );
}
