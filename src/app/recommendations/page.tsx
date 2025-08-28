import Header from '@/components/layout/header';
import AiRecommendations from '@/components/ai-recommendations';

export default function RecommendationsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header title="Recomendaciones con IA" />
      <main className="flex-1 p-4 md:p-6">
        <AiRecommendations />
      </main>
    </div>
  );
}
