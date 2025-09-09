
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';


const eventSchema = z.object({
  title: z.string().min(5, 'El título es muy corto'),
  description: z.string().min(10, 'La descripción es muy corta'),
  imageUrl: z.string().url('URL de imagen inválida'),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().optional(),
  time: z.string().min(1, 'La hora es requerida'),
  location: z.string().min(3, 'La ubicación es muy corta'),
  attendees: z.coerce.number().min(0).optional().default(0),
});

type EventFormValues = z.infer<typeof eventSchema>;

export default function AdminDashboardPage() {
  const { user, isAdmin, loading, signOut, db } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
        title: '',
        description: '',
        imageUrl: 'https://picsum.photos/600/400',
        startDate: '',
        endDate: '',
        time: '',
        location: '',
        attendees: 0,
    }
  });

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast({ title: 'Acceso Denegado', description: 'No tienes permiso para ver esta página.', variant: 'destructive' });
      router.push('/login');
    }
  }, [user, isAdmin, loading, router, toast]);

  if (loading || !isAdmin || !db) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const onSubmit = async (values: EventFormValues) => {
    if (!db) {
        toast({ title: 'Error', description: 'La base de datos no está disponible.', variant: 'destructive' });
        return;
    }
    try {
        const docRef = await addDoc(collection(db, 'events'), {
            ...values,
            createdAt: serverTimestamp(),
        });
        toast({ title: '¡Éxito!', description: 'El evento ha sido creado.' });
        form.reset();
    } catch (error) {
        console.error("Error adding document: ", error);
        toast({ title: 'Error', description: 'No se pudo crear el evento.', variant: 'destructive' });
    }
  };


  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Panel de Administrador</h1>
        <Button onClick={signOut} variant="outline">Cerrar Sesión</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Añadir Nuevo Evento</CardTitle>
          <CardDescription>Completa el formulario para añadir un nuevo evento al calendario.</CardDescription>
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
                        <FormLabel>URL de la Imagen</FormLabel>
                        <FormControl>
                            <Input placeholder="https://example.com/image.jpg" {...field} />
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
                            <FormItem>
                            <FormLabel>Fecha de Inicio (YYYY-MM-DD)</FormLabel>
                            <FormControl>
                                <Input type="date" placeholder="2024-08-20" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="endDate"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Fecha de Fin (Opcional, YYYY-MM-DD)</FormLabel>
                            <FormControl>
                                <Input type="date" placeholder="2024-08-24" {...field} />
                            </FormControl>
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
                Añadir Evento
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
