
'use client';

import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { useNewsArticle } from '@/hooks/use-firestore';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import ReminderButton from '@/components/reminder-button';
import { Skeleton } from '@/components/ui/skeleton';

export default function NewsDetailPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { article, loading, error } = useNewsArticle(id);

  if (loading) {
    return (
        <main className="flex-1 bg-background py-8 md:py-12">
            <div className="container mx-auto max-w-4xl px-4">
                <Card className="overflow-hidden">
                <Skeleton className="h-64 w-full md:h-96" />
                <CardContent className="p-6 md:p-8">
                    <Skeleton className="h-10 w-3/4 mb-4" />
                    <div className="space-y-3 mb-6">
                        <Skeleton className="h-5 w-1/4" />
                        <Skeleton className="h-5 w-1/3" />
                    </div>
                    <Skeleton className="h-24 w-full mb-8" />
                </CardContent>
                </Card>
            </div>
        </main>
    );
  }

  if (error || !article) {
    notFound();
  }

  return (
    <main className="flex-1 bg-background py-8 md:py-12">
      <div className="container mx-auto max-w-4xl px-4">
        <Card className="overflow-hidden">
          <CardHeader className="p-0">
            <div className="relative h-64 w-full md:h-96 bg-muted/30">
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                className="object-contain"
                data-ai-hint="article photo"
              />
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <div className="mb-4 flex items-center gap-4 flex-wrap">
                        <Badge variant="secondary">{article.category}</Badge>
                        <p className="text-sm text-muted-foreground">{article.date}</p>
                    </div>
                    <CardTitle className="mb-4 text-3xl font-bold md:text-4xl">{article.title}</CardTitle>
                </div>
                <div className="ml-auto flex-shrink-0">
                  <ReminderButton itemId={article.id} />
                </div>
            </div>

            <CardDescription className="text-lg text-foreground/80 whitespace-pre-wrap">
              {article.excerpt}
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
