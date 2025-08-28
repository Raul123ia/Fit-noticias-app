'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Sparkles } from 'lucide-react';
import { recommendArticles } from '@/ai/flows/recommend-articles';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  academicInterests: z.string().min(10, 'Por favor, describe tus intereses con más detalle.'),
  currentEvents: z.string().min(10, 'Por favor, describe los eventos actuales con más detalle.'),
});

export default function AiRecommendations() {
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      academicInterests: '',
      currentEvents: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setRecommendations([]);
    try {
      const result = await recommendArticles(values);
      if (result.recommendedArticles) {
        setRecommendations(result.recommendedArticles.split(',').map(s => s.trim()).filter(Boolean));
      } else {
        setError('No se pudieron generar recomendaciones con la información proporcionada.');
      }
    } catch (e) {
      setError('Hubo un error al generar las recomendaciones. Por favor, intenta de nuevo.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Descubre Artículos y Eventos Relevantes</CardTitle>
          <CardDescription>
            Ingresa tus intereses académicos y los eventos actuales en la facultad para recibir recomendaciones personalizadas por nuestra IA.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="academicInterests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tus Intereses Académicos</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ej: Desarrollo de software, inteligencia artificial, robótica..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentEvents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Eventos Actuales en la Facultad</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ej: Semana de la ingeniería, conferencias sobre ciberseguridad..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Obtener Recomendaciones
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recomendaciones para ti</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm">
              {recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
