'use client';

import Image from 'next/image';
import { Bookmark } from 'lucide-react';
import type { NewsArticle } from '@/lib/types';
import { useSavedItems } from '@/hooks/use-saved-items';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  const { isSaved, toggleSaved, isLoaded } = useSavedItems();
  const saved = isSaved(article.id);

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            data-ai-hint="article photo"
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <Badge variant="secondary" className="mb-2">{article.category}</Badge>
        <CardTitle className="mb-2 text-lg font-semibold leading-snug">{article.title}</CardTitle>
        <CardDescription className="line-clamp-3">{article.excerpt}</CardDescription>
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <p className="text-sm text-muted-foreground">{article.date}</p>
        {!isLoaded ? <Skeleton className="h-8 w-8 rounded-full" /> : 
        <Button
          variant="ghost"
          size="icon"
          onClick={() => toggleSaved(article.id)}
          aria-label={saved ? 'Quitar de guardados' : 'Guardar'}
          disabled={!isLoaded}
        >
          <Bookmark className={cn('h-5 w-5', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} />
        </Button>
        }
      </CardFooter>
    </Card>
  );
}
