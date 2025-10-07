
'use client';

import { notFound, useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useEventForAdmin } from '@/hooks/use-firestore';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, MapPin, Users, Loader2, Check, X, Edit, ArrowLeft } from 'lucide-react';
import EventAttendance from '@/components/event-attendance';
import { Skeleton } from '@/components/ui/skeleton';
import EventAttendeesList from '@/components/event-attendees-list';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

export default function EventPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const { db, userProfile } = useAuth();
  const { toast } = useToast();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { event, loading, error } = useEventForAdmin(id);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdmin = userProfile?.role === 'admin';

  const handleStatusChange = async (newStatus: 'approved' | 'rejected') => {
    if (!db || !event || !isAdmin) return;

    setIsSubmitting(true);
    try {
        const eventRef = doc(db, 'events', event.id);
        await updateDoc(eventRef, { status: newStatus });
        toast({
            title: `Evento ${newStatus === 'approved' ? 'Aprobado' : 'Rechazado'}`,
            description: `El evento ha sido marcado como ${newStatus === 'approved' ? 'aprobado' : 'rechazado'}.`,
        });
        router.push('/admin/dashboard');
    } catch (error) {
        console.error("Error updating status: ", error);
        toast({ title: 'Error', description: 'No se pudo actualizar el estado del evento.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };


  if (loading) {
    return (
        <main className="flex-1 bg-background py-8 md:py-12">
            <div className="container mx-auto max-w-4xl px-4">
                <Skeleton className="h-10 w-48 mb-6" />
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

  const getStatusVariant = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
        case 'approved': return 'default';
        case 'pending': return 'secondary';
        case 'rejected': return 'destructive';
    }
  }

  return (
    <main className="flex-1 bg-background py-8 md:py-12">
      <div className="container mx-auto max-w-4xl px-4">
        
        <div className="mb-6">
            <Button variant="outline" onClick={() => router.push('/admin/dashboard')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver al Panel
            </Button>
        </div>

        <Card className="overflow-hidden border-2 border-primary/20">
          <CardHeader className="bg-muted/30 p-4 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                   <h2 className="text-xl font-semibold">Vista Previa de {isAdmin ? 'Administrador' : 'Colaborador'}</h2>
                   <Badge variant={getStatusVariant(event.status)} className="capitalize">{event.status}</Badge>
                </div>
                {isAdmin && (
                    <div className="flex gap-2">
                        <Button onClick={() => handleStatusChange('approved')} disabled={isSubmitting || event.status === 'approved'}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Check className="mr-2 h-4 w-4" />}
                            Aprobar
                        </Button>
                        <Button variant="destructive" onClick={() => handleStatusChange('rejected')} disabled={isSubmitting || event.status === 'rejected'}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <X className="mr-2 h-4 w-4" />}
                            Rechazar
                        </Button>
                        <Button variant="secondary" onClick={() => router.push('/admin/dashboard')}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                        </Button>
                    </div>
                )}
            </div>
          </CardHeader>
          <div className="relative h-64 w-full md:h-96 bg-muted/30">
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              className="object-contain"
              data-ai-hint="event photo"
            />
          </div>
          <CardContent className="p-6 md:p-8">
            <CardTitle className="text-3xl font-bold md:text-4xl">{event.title}</CardTitle>
            
            <div className="my-6 space-y-3 text-muted-foreground">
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

            <CardDescription className="mb-8 text-lg text-foreground/80 whitespace-pre-wrap">
              {event.description}
            </CardDescription>

            {event.status === 'approved' ? (
                 <EventAttendance eventId={event.id} initialAttendees={event.attendees || 0} />
            ): (
                <div className="rounded-lg border-2 border-dashed p-6 text-center text-muted-foreground">
                    <p>La confirmación de asistencia estará disponible una vez que el evento sea aprobado.</p>
                </div>
            )}

          </CardContent>

          <CardFooter className="p-6 md:p-8 pt-0">
             <EventAttendeesList eventId={event.id} />
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
