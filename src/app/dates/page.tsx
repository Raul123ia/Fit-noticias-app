import { importantDates } from '@/lib/data';
import DateCard from '@/components/date-card';

export default function DatesPage() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Fechas Importantes</h1>
        <div className="mx-auto grid w-full max-w-3xl gap-4">
          {importantDates.map((date) => (
            <DateCard key={date.id} date={date} />
          ))}
        </div>
      </main>
  );
}
