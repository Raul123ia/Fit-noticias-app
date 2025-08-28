import Link from 'next/link';
import { news } from '@/lib/data';
import NewsCard from '@/components/news-card';

export default function NewsPage() {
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
