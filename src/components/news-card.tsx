
'use client';

import Image from 'next/image';
import { Bookmark } from 'lucide-react';
import type { NewsArticle } from '@/lib/types';
import { useSavedItems } from '@/hooks/use-saved-items';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  const { isSaved, toggleSaved, isLoaded } = useSavedItems();
  const saved = isSaved(article.id);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaved(article.id);
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg w-full">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full bg-muted/30">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain"
            data-ai-hint="article photo"
          />
           <div className="absolute top-2 right-2">
            {!isLoaded ? <Skeleton className="h-8 w-8 rounded-full" /> : 
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBookmarkClick}
                aria-label={saved ? 'Quitar de guardados' : 'Guardar'}
                disabled={!isLoaded}
                className="bg-background/70 hover:bg-background"
              >
                <Bookmark className={cn('h-5 w-5', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} />
              </Button>
            }
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <CardTitle className="mb-2 text-lg font-semibold leading-snug">{article.title}</CardTitle>
         <Badge variant="secondary" className="text-xs">{article.category}</Badge>
      </CardContent>
       <CardFooter className="flex items-center justify-end p-4 pt-0 mt-auto">
        <p className="text-sm text-muted-foreground">{article.date}</p>
      </CardFooter>
    </Card>
  );
}
