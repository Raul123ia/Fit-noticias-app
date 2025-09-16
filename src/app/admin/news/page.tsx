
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
import { Loader2, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { collection, addDoc, serverTimestamp, query, getDocs, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import type { NewsArticle } from '@/lib/types';
import Image from 'next/image';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ImageUploader from '@/components/image-uploader';

const newsSchema = z.object({
  title: z.string().min(5, 'El título es muy corto'),
  excerpt: z.string().min(10, 'El extracto es muy corto'),
  imageUrl: z.string().url('Debes subir una imagen y esperar a que cargue la URL.'),
  category: z.string().min(3, 'La categoría es muy corta'),
});

type NewsFormValues = z.infer<typeof newsSchema>;

export default function AdminNewsPage() {
  const { user, userProfile, loading, db } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [isFetchingNews, setIsFetchingNews] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);

  const isAdmin = userProfile?.role === 'admin';

  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: '',
      excerpt: '',
      imageUrl: '',
      category: '',
    },
  });

  const fetchNews = async () => {
    if (!db) return;
    setIsFetchingNews(true);
    try {
      const newsCollection = collection(db, 'news');
      const q = query(newsCollection, orderBy('createdAt', 'desc'));
      const newsSnapshot = await getDocs(q);
      const newsList = newsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as NewsArticle));
      setNews(newsList);
    } catch (error) {
      console.error("Error fetching news: ", error);
      toast({ title: 'Error', description: 'No se pudieron cargar las noticias.', variant: 'destructive' });
    } finally {
      setIsFetchingNews(false);
    }
  };

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast({ title: 'Acceso Denegado', description: 'No tienes permiso para ver esta página.', variant: 'destructive' });
      router.push('/admin/dashboard');
    }
  }, [user, userProfile, loading, router, toast, isAdmin]);

  useEffect(() => {
    fetchNews();
  }, [db]);

  if (loading || !userProfile || !db) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const onSubmit = async (values: NewsFormValues) => {
    if (!db || !user) return;
    try {
      await addDoc(collection(db, 'news'), {
        ...values,
        createdAt: serverTimestamp(),
      });
      toast({ title: '¡Éxito!', description: 'La noticia ha sido creada y publicada.' });
      form.reset({
        title: '',
        excerpt: '',
        imageUrl: '',
        category: ''
      });
      fetchNews();
    } catch (error) {
      console.error("Error adding document: ", error);
      toast({ title: 'Error', description: 'No se pudo crear la noticia.', variant: 'destructive' });
    }
  };

  const handleEditNews = (article: NewsArticle) => {
    setSelectedNews(article);
    setIsEditDialogOpen(true);
  };

  const handleUpdateNews = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !selectedNews) return;

    const values = {
      title: e.currentTarget.title.value,
      excerpt: e.currentTarget.excerpt.value,
      imageUrl: e.currentTarget.imageUrl.value,
      category: e.currentTarget.category.value,
    };

    try {
      const newsRef = doc(db, 'news', selectedNews.id);
      await updateDoc(newsRef, values);
      toast({ title: 'Noticia Actualizada', description: 'La noticia ha sido actualizada correctamente.' });
      setIsEditDialogOpen(false);
      fetchNews();
    } catch (error) {
      console.error("Error updating news: ", error);
      toast({ title: 'Error', description: 'No se pudo actualizar la noticia.', variant: 'destructive' });
    }
  };

  const handleDeleteNews = async (newsId: string) => {
    if (!db || !isAdmin) return;
    try {
      const newsRef = doc(db, 'news', newsId);
      await deleteDoc(newsRef);
      toast({ title: 'Noticia Eliminada', description: 'La noticia ha sido eliminada permanentemente.' });
      fetchNews();
    } catch (error) {
      console.error("Error deleting news: ", error);
      toast({ title: 'Error', description: 'No se pudo eliminar la noticia.', variant: 'destructive' });
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestión de Noticias</h1>
        <Button onClick={() => router.push('/admin/dashboard')} variant="outline">Volver al Dashboard</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Añadir Nueva Noticia</CardTitle>
          <CardDescription>Completa el formulario para publicar una nueva noticia.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título de la noticia" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Extracto / Contenido</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Escribe el contenido de la noticia aquí..." {...field} />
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
                          <FormLabel>Imagen de la Noticia</FormLabel>
                          <FormControl>
                              <ImageUploader 
                                  folder="news"
                                  onUrlChange={(url) => form.setValue('imageUrl', url, { shouldValidate: true })} 
                              />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Académico, Deportes, Cultural" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publicar Noticia
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gestionar Noticias Publicadas</CardTitle>
          <CardDescription>Edita o elimina las noticias existentes.</CardDescription>
        </CardHeader>
        <CardContent>
          {isFetchingNews ? <Loader2 className="h-6 w-6 animate-spin" /> :
           news.length > 0 ? (
              <div className="space-y-4">
                {news.map(article => (
                  <Card key={article.id} className="flex flex-col md:flex-row items-start gap-4 p-4">
                    <Image src={article.imageUrl} alt={article.title} width={150} height={100} className="rounded-md object-cover" />
                    <div className="flex-1">
                      <h3 className="font-bold">{article.title}</h3>
                      <p className="text-sm text-muted-foreground">{article.category}</p>
                    </div>
                    <div className="flex gap-2 self-center md:self-end">
                      <Button variant="outline" size="icon" onClick={() => handleEditNews(article)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="icon">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro de eliminar esta noticia?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. La noticia se eliminará permanentemente.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteNews(article.id)} className="bg-destructive hover:bg-destructive/90">
                              Sí, eliminar noticia
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </Card>
                ))}
              </div>
            ) : <p className="text-muted-foreground">No hay noticias publicadas.</p>
          }
        </CardContent>
      </Card>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Noticia</DialogTitle>
            <DialogDescription>
              Modifica los detalles de la noticia y guarda los cambios.
            </DialogDescription>
          </DialogHeader>
          {selectedNews && (
            <form onSubmit={handleUpdateNews} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
              <div>
                <Label htmlFor="title">Título</Label>
                <Input id="title" name="title" defaultValue={selectedNews.title} />
              </div>
              <div>
                <Label htmlFor="excerpt">Extracto / Contenido</Label>
                <Textarea id="excerpt" name="excerpt" defaultValue={selectedNews.excerpt} />
              </div>
              <div>
                <Label htmlFor="imageUrl">URL de la Imagen</Label>
                <Input id="imageUrl" name="imageUrl" defaultValue={selectedNews.imageUrl} />
                <ImageUploader 
                    folder="news"
                    onUrlChange={(url) => {
                        const input = document.getElementById('imageUrl') as HTMLInputElement;
                        if(input) input.value = url;
                    }}
                    defaultUrl={selectedNews.imageUrl}
                />
              </div>
              <div>
                <Label htmlFor="category">Categoría</Label>
                <Input id="category" name="category" defaultValue={selectedNews.category} />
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
