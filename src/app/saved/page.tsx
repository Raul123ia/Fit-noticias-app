import SavedItemsList from '@/components/saved-items-list';

export default function SavedPage() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
       <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Mis Elementos Guardados</h1>
        <SavedItemsList />
      </main>
  );
}
