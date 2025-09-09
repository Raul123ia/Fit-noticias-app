
// This file is now a fallback and will be phased out as we move to Firestore.
// The data here is kept for reference and to prevent breaking components that haven't been migrated yet.
import type { NewsArticle, Event, ImportantDate } from './types';
import { Timestamp } from "firebase/firestore";

export const news: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Nueva Acreditación para Ingeniería en Sistemas',
    excerpt: 'El programa de Ingeniería en Sistemas Computacionales ha recibido la acreditación por parte del CACEI, reafirmando su excelencia académica.',
    imageUrl: 'https://picsum.photos/600/400?random=1',
    category: 'Académico',
    date: '15 de Julio, 2024',
    createdAt: Timestamp.fromDate(new Date('2024-07-15')),
  },
];

export const events: Event[] = [
   {
    id: 'event-1',
    title: 'Semana de la Ingeniería 2024',
    description: 'Una semana llena de conferencias, talleres y concursos para todos los estudiantes de la facultad.',
    imageUrl: 'https://picsum.photos/600/400?random=5',
    date: '20-24 de Agosto, 2024',
    startDate: '2024-08-20',
    endDate: '2024-08-24',
    time: '09:00 - 18:00',
    location: 'Auditorio "Ing. Miguel Alemán"',
    attendees: 125,
  },
];

export const importantDates: ImportantDate[] = [
  {
    id: 'date-1',
    title: 'Inicio de Clases Semestre Agosto-Diciembre 2024',
    date: '12 de Agosto, 2024',
    description: 'Primer día del periodo escolar. ¡Bienvenidos todos!',
    startDate: '2024-08-12',
  },
];
