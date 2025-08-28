import Header from '@/components/layout/header';
import { news } from '@/lib/data';
import NewsCard from '@/components/news-card';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header title="Noticias y Anuncios" />
      <main className="flex-1 p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {news.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </main>
    </div>
  );
}
