import Header from '@/components/layout/header';
import SavedItemsList from '@/components/saved-items-list';

export default function SavedPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header title="Mis Elementos Guardados" />
      <main className="flex-1 p-4 md:p-6">
        <SavedItemsList />
      </main>
    </div>
  );
}
