import Header from '@/components/layout/header';
import { importantDates } from '@/lib/data';
import DateCard from '@/components/date-card';

export default function DatesPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header title="Fechas Importantes" />
      <main className="flex-1 p-4 md:p-6">
        <div className="mx-auto grid max-w-3xl gap-4">
          {importantDates.map((date) => (
            <DateCard key={date.id} date={date} />
          ))}
        </div>
      </main>
    </div>
  );
}
