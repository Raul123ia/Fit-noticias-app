
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Users, Edit, Trash2, Newspaper, Calendar as CalendarIcon, Eye } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { collection, addDoc, serverTimestamp, where, query, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import Image from 'next/image';
import { useAllEvents } from '@/hooks/use-firestore';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { es } from 'date-fns/locale';
import ImageUploader from '@/components/image-uploader';

const eventSchema = z.object({
  title: z.string().min(5, 'El título es muy corto'),
  description: z.string().min(10, 'La descripción es muy corta'),
  imageUrl: z.string().url('Debes subir una imagen y esperar a que cargue la URL.'),
  startDate: z.date({ required_error: 'La fecha de inicio es requerida.'}),
  endDate: z.date().optional(),
  time: z.string().min(1, 'La hora es requerida'),
  location: z.string().min(3, 'La ubicación es muy corta'),
  attendees: z.coerce.number().min(0).optional().default(0),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

type EventFormValues = z.infer<typeof eventSchema>;

// Helper to format date to YYYY-MM-DD string for Firestore
const formatDateForDb = (date?: Date): string | undefined => {
    if (!date) return undefined;
    return format(date, "yyyy-MM-dd");
};

export default function AdminDashboardPage() {
  const { user, userProfile, loading, signOut, db } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [pendingEvents, setPendingEvents] = useState<Event[]>([]);
  const [isFetchingEvents, setIsFetchingEvents] = useState(true);
  
  const { allEvents, loading: allEventsLoading, refetch: refetchAllEvents } = useAllEvents();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);


  const isAdmin = userProfile?.role === 'admin';
  const isCollaborator = userProfile?.role === 'collaborator';

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
        title: '',
        description: '',
        imageUrl: '',
        startDate: undefined,
        endDate: undefined,
        time: '',
        location: '',
        attendees: 0,
    }
  });

  const fetchPendingEvents = async () => {
    if (isAdmin && db) {
        setIsFetchingEvents(true);
        try {
          const eventsCollection = collection(db, 'events');
          const q = query(eventsCollection, where('status', '==', 'pending'));
          const eventSnapshot = await getDocs(q);
          const eventList = eventSnapshot.docs.map(doc => ({...doc.data(), id: doc.id } as Event));
          setPendingEvents(eventList);
        } catch (error) {
          console.error("Error fetching pending events: ", error);
          toast({ title: 'Error', description: 'No se pudieron cargar los eventos pendientes.', variant: 'destructive' });
        } finally {
          setIsFetchingEvents(false);
        }
    }
  };

  useEffect(() => {
    if (!loading && (!isAdmin && !isCollaborator)) {
      toast({ title: 'Acceso Denegado', description: 'No tienes permiso para ver esta página.', variant: 'destructive' });
      router.push('/login');
    }
  }, [user, userProfile, loading, router, toast, isAdmin, isCollaborator]);
  
  useEffect(() => {
    fetchPendingEvents();
  }, [isAdmin, db, toast]);


  if (loading || !userProfile || !db) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const onSubmit = async (values: EventFormValues) => {
    if (!db || !user) {
        toast({ title: 'Error', description: 'No estás autenticado o la base de datos no está disponible.', variant: 'destructive' });
        return;
    }
    
    const dataToSave = {
        ...values,
        startDate: formatDateForDb(values.startDate)!, // It's required, so it will be defined
        endDate: formatDateForDb(values.endDate),
        status: userProfile?.role === 'admin' ? 'approved' : 'pending',
        createdBy: user.uid,
        createdAt: serverTimestamp(),
    };

    try {
        await addDoc(collection(db, 'events'), dataToSave);
        toast({ title: '¡Éxito!', description: userProfile?.role === 'admin' ? 'El evento ha sido creado y publicado.' : 'El evento ha sido enviado para aprobación.' });
        form.reset({
            title: '',
            description: '',
            imageUrl: '',
            startDate: undefined,
            endDate: undefined,
            time: '',
            location: '',
            attendees: 0,
        });
        fetchPendingEvents();
        refetchAllEvents();
    } catch (error) {
        console.error("Error adding document: ", error);
        toast({ title: 'Error', description: 'No se pudo crear el evento.', variant: 'destructive' });
    }
  };
  
  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !selectedEvent) return;

    const values = {
        title: e.currentTarget.title.value,
        description: e.currentTarget.description.value,
        imageUrl: e.currentTarget.imageUrl.value,
        startDate: e.currentTarget.startDate.value,
        endDate: e.currentTarget.endDate.value,
        time: e.currentTarget.time.value,
        location: e.currentTarget.location.value,
        status: e.currentTarget.status.value as 'pending' | 'approved' | 'rejected',
    };

    try {
        const eventRef = doc(db, 'events', selectedEvent.id);
        await updateDoc(eventRef, values);
        toast({ title: 'Evento Actualizado', description: 'El evento ha sido actualizado correctamente.' });
        setIsEditDialogOpen(false);
        fetchPendingEvents();
        refetchAllEvents();
    } catch (error) {
        console.error("Error updating event: ", error);
        toast({ title: 'Error', description: 'No se pudo actualizar el evento.', variant: 'destructive' });
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!db || !isAdmin) return;
    try {
        const eventRef = doc(db, 'events', eventId);
        await deleteDoc(eventRef);
        toast({ title: 'Evento Eliminado', description: 'El evento ha sido eliminado permanentemente.' });
        fetchPendingEvents();
        refetchAllEvents();
    } catch (error) {
        console.error("Error deleting event: ", error);
        toast({ title: 'Error', description: 'No se pudo eliminar el evento.', variant: 'destructive' });
    }
  };


  const handleApproveEvent = async (eventId: string) => {
     if (!db) return;
     try {
        const eventRef = doc(db, 'events', eventId);
        await updateDoc(eventRef, { status: 'approved' });
        fetchPendingEvents();
        refetchAllEvents();
        toast({ title: 'Evento Aprobado', description: 'El evento ahora es visible para todos los usuarios.' });
     } catch (error) {
        console.error("Error approving event: ", error);
        toast({ title: 'Error', description: 'No se pudo aprobar el evento.', variant: 'destructive' });
     }
  };
  
  const handleRejectEvent = async (eventId: string) => {
      if (!db) return;
      try {
          const eventRef = doc(db, 'events', eventId);
          await updateDoc(eventRef, { status: 'rejected' });
          fetchPendingEvents();
          refetchAllEvents();
          toast({ title: 'Evento Rechazado', description: 'El evento ha sido rechazado.' });
      } catch (error) {
          console.error("Error rejecting event: ", error);
          toast({ title: 'Error', description: 'No se pudo rechazar el evento.', variant: 'destructive' });
      }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Panel de {userProfile.role === 'admin' ? 'Administrador' : 'Colaborador'}</h1>
        <Button onClick={signOut} variant="outline">Cerrar Sesión</Button>
      </div>

      <div className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isAdmin && (
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Gestionar Usuarios</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">Usuarios</div>
                      <p className="text-xs text-muted-foreground">Ver y gestionar roles de usuarios</p>
                      <Button asChild className="mt-4">
                       <Link href="/admin/users">Ir al Panel de Usuarios</Link>
                     </Button>
                  </CardContent>
              </Card>
            )}
             {(isAdmin || isCollaborator) && (
               <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Gestionar Noticias</CardTitle>
                      <Newspaper className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">Noticias</div>
                      <p className="text-xs text-muted-foreground">Crear, editar y eliminar noticias</p>
                      <Button asChild className="mt-4">
                       <Link href="/admin/news">Ir al Panel de Noticias</Link>
                     </Button>
                  </CardContent>
              </Card>
            )}
          </div>

        {(isAdmin || isCollaborator) && (
          <Card>
            <CardHeader>
              <CardTitle>Añadir Nuevo Evento</CardTitle>
              <CardDescription>Completa el formulario para añadir un nuevo evento. {isCollaborator && "Será revisado por un administrador antes de publicarse."}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Título del Evento</FormLabel>
                            <FormControl>
                                <Input placeholder="Ej: Semana de la Ingeniería" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Descripción</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Describe el evento..." {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Imagen del Evento</FormLabel>
                                <FormControl>
                                    <ImageUploader 
                                        folder="events"
                                        onUrlChange={(url) => form.setValue('imageUrl', url, { shouldValidate: true })} 
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Fecha de Inicio</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP", { locale: es })
                                            ) : (
                                                <span>Elige una fecha</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) => date < new Date("1900-01-01")}
                                        initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Fecha de Fin (Opcional)</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP", { locale: es })
                                            ) : (
                                                <span>Elige una fecha</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) => date < new Date("1900-01-01")}
                                        initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="time"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Hora</FormLabel>
                                <FormControl>
                                    <Input placeholder="09:00 - 18:00" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Ubicación</FormLabel>
                                <FormControl>
                                    <Input placeholder="Auditorio principal" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                     </div>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isCollaborator ? 'Enviar a Aprobación' : 'Añadir y Publicar Evento'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}
        
        {isAdmin && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Eventos Pendientes de Aprobación</CardTitle>
                    <CardDescription>Revisa y aprueba los eventos enviados por los colaboradores.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isFetchingEvents ? <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin" /></div> :
                     pendingEvents.length > 0 ? (
                        <div className="space-y-4">
                            {pendingEvents.map(event => (
                                <Card key={event.id} className="flex flex-col sm:flex-row items-start gap-4 p-4">
                                    <div className="relative w-full sm:w-32 h-24 bg-muted/30 rounded-md overflow-hidden">
                                        <Image src={event.imageUrl} alt={event.title} fill className="object-contain" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold">{event.title}</h3>
                                        <p className="text-xs text-muted-foreground mt-1">{event.startDate} a las {event.time}</p>
                                    </div>
                                    <div className="flex flex-col gap-2 self-start sm:self-center">
                                        <Button size="sm" variant="outline" asChild>
                                          <Link href={`/admin/events/preview/${event.id}`}><Eye className="mr-2 h-4 w-4" />Vista Previa</Link>
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                     ) : <p className="text-muted-foreground text-center p-4">No hay eventos pendientes de aprobación.</p>
                    }
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Gestionar Todos los Eventos</CardTitle>
                    <CardDescription>Edita o elimina cualquier evento del sistema.</CardDescription>
                </CardHeader>
                <CardContent>
                    {allEventsLoading ? <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin" /></div> :
                     allEvents.length > 0 ? (
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                            {allEvents.map(event => (
                                <Card key={event.id} className="flex items-center gap-4 p-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold">{event.title}</h3>
                                        <p className="text-sm text-muted-foreground">Estado: <span className="font-medium">{event.status}</span></p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="icon" onClick={() => handleEditEvent(event)}>
                                            <Edit className="h-4 w-4" />
                                            <span className="sr-only">Editar</span>
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="icon">
                                                    <Trash2 className="h-4 w-4" />
                                                    <span className="sr-only">Eliminar</span>
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>¿Estás seguro de eliminar este evento?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Esta acción no se puede deshacer. El evento se eliminará permanentemente.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDeleteEvent(event.id)} className="bg-destructive hover:bg-destructive/90">
                                                        Sí, eliminar evento
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </Card>
                            ))}
                        </div>
                     ) : <p className="text-muted-foreground text-center p-4">No hay eventos para gestionar.</p>
                    }
                </CardContent>
            </Card>
          </div>
        )}
      </div>
      
       <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Editar Evento</DialogTitle>
                    <DialogDescription>
                        Modifica los detalles del evento y guarda los cambios.
                    </DialogDescription>
                </DialogHeader>
                {selectedEvent && (
                <form onSubmit={handleUpdateEvent} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
                    <Button size="sm" variant="outline" className="mb-4" asChild>
                        <Link href={`/admin/events/preview/${selectedEvent.id}`} target="_blank" rel="noopener noreferrer">
                            <Eye className="mr-2 h-4 w-4" />
                            Vista Previa
                        </Link>
                    </Button>
                    <div>
                        <Label htmlFor="title">Título del Evento</Label>
                        <Input id="title" name="title" defaultValue={selectedEvent.title} />
                    </div>
                     <div>
                        <Label htmlFor="description">Descripción</Label>
                        <Textarea id="description" name="description" defaultValue={selectedEvent.description} />
                    </div>
                     <div>
                        <Label htmlFor="imageUrl">URL de la Imagen</Label>
                        <Input id="imageUrl" name="imageUrl" defaultValue={selectedEvent.imageUrl} />
                         <ImageUploader 
                            folder="events"
                            onUrlChange={(url) => {
                                const input = document.getElementById('imageUrl') as HTMLInputElement;
                                if(input) input.value = url;
                            }}
                            defaultUrl={selectedEvent.imageUrl}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <Label htmlFor="startDate">Fecha de Inicio</Label>
                           <Input id="startDate" name="startDate" type="date" defaultValue={selectedEvent.startDate} />
                        </div>
                        <div>
                           <Label htmlFor="endDate">Fecha de Fin (Opcional)</Label>
                           <Input id="endDate" name="endDate" type="date" defaultValue={selectedEvent.endDate} />
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <Label htmlFor="time">Hora</Label>
                           <Input id="time" name="time" defaultValue={selectedEvent.time} />
                        </div>
                        <div>
                           <Label htmlFor="location">Ubicación</Label>
                           <Input id="location" name="location" defaultValue={selectedEvent.location} />
                        </div>
                    </div>
                     <div>
                        <Label htmlFor="status">Estado</Label>
                        <Select name="status" defaultValue={selectedEvent.status}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un estado" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pending">Pendiente</SelectItem>
                                <SelectItem value="approved">Aprobado</SelectItem>
                                <SelectItem value="rejected">Rechazado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="secondary" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
                        <Button type="submit">Guardar Cambios</Button>
                    </DialogFooter>
                </form>
                )}
            </DialogContent>
        </Dialog>

    </main>
  );
}
