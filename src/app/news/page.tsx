
'use client';

import Link from 'next/link';
import { useNews } from '@/hooks/use-firestore';
import NewsCard from '@/components/news-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function NewsPage() {
  const { news, loading, error } = useNews();

  if (loading) {
    return (
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Noticias y Anuncios</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-80 w-full" />
            ))}
            </div>
        </main>
    );
  }
  
  if (error) {
    return <main className="flex flex-1 items-center justify-center p-4">Error al cargar noticias: {error.message}</main>;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
       <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Noticias y Anuncios</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {news.map((article) => (
            <Link key={article.id} href={`/news/${article.id}`} className="flex">
              <NewsCard article={article} />
            </Link>
          ))}
        </div>
      </main>
  );
}
