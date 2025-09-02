import type { NewsArticle, Event, ImportantDate } from './types';

export const news: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Nueva Acreditación para Ingeniería en Sistemas',
    excerpt: 'El programa de Ingeniería en Sistemas Computacionales ha recibido la acreditación por parte del CACEI, reafirmando su excelencia académica.',
    imageUrl: 'https://picsum.photos/600/400?random=1',
    category: 'Académico',
    date: '15 de Julio, 2024',
    startDate: '2024-07-15',
  },
  {
    id: 'news-2',
    title: 'Ganadores del Concurso de Robótica FIT 2024',
    excerpt: 'Estudiantes de mecatrónica obtienen el primer lugar en la competencia nacional de robótica con su innovador prototipo.',
    imageUrl: 'https://picsum.photos/600/400?random=2',
    category: 'Concursos',
    date: '12 de Julio, 2024',
    startDate: '2024-07-12',
  },
  {
    id: 'news-3',
    title: 'Inicia Programa de Intercambio con Universidades de Canadá',
    excerpt: 'La FIT abre la convocatoria para el programa de movilidad estudiantil para el semestre Enero-Junio 2025.',
    imageUrl: 'https://picsum.photos/600/400?random=3',
    category: 'Internacional',
    date: '10 de Julio, 2024',
    startDate: '2024-07-10',
  },
  {
    id: 'news-4',
    title: 'Conferencia sobre Inteligencia Artificial en la Industria',
    excerpt: 'Expertos de la industria compartirán sus conocimientos sobre la aplicación de la IA en el sector productivo.',
    imageUrl: 'https://picsum.photos/600/400?random=4',
    category: 'Eventos',
    date: '8 de Julio, 2024',
    startDate: '2024-07-08',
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
  {
    id: 'event-2',
    title: 'Feria de Proyectos Finales',
    description: 'Presentación de los mejores proyectos desarrollados por los estudiantes durante el semestre.',
    imageUrl: 'https://picsum.photos/600/400?random=6',
    date: '5 de Diciembre, 2024',
    startDate: '2024-12-05',
    time: '10:00 - 14:00',
    location: 'Gimnasio de la Facultad',
    attendees: 78,
  },
  {
    id: 'event-3',
    title: 'Taller de Desarrollo de Apps Móviles con Flutter',
    description: 'Aprende a crear aplicaciones para iOS y Android desde cero con el framework de Google.',
    imageUrl: 'https://picsum.photos/600/400?random=7',
    date: '18 de Septiembre, 2024',
    startDate: '2024-09-18',
    time: '16:00 - 19:00',
    location: 'Laboratorio de Cómputo 3',
    attendees: 30,
  },
    {
    id: 'event-4',
    title: 'FIT-Con 2024',
    description: 'Conferencia anual sobre tecnologías emergentes y su impacto en la ingeniería.',
    imageUrl: 'https://picsum.photos/600/400?random=8',
    date: '15 de Agosto, 2024',
    startDate: '2024-08-15',
    time: '10:00 - 17:00',
    location: 'Centro de convenciones de Tampico',
    attendees: 250,
  },
  {
    id: 'event-5',
    title: 'Conferencia de Ciberseguridad',
    description: 'Aprende sobre las últimas amenazas y cómo protegerte.',
    imageUrl: 'https://picsum.photos/600/400?random=9',
    date: '22 de Agosto, 2024',
    startDate: '2024-08-22',
    time: '11:00 - 13:00',
    location: 'Sala de usos múltiples',
    attendees: 95,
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
  {
    id: 'date-2',
    title: 'Fecha Límite para Bajas de Materias',
    date: '30 de Agosto, 2024',
    description: 'Último día para dar de baja asignaturas sin que afecte el kardex.',
    startDate: '2024-08-30',
  },
  {
    id: 'date-3',
    title: 'Periodo de Exámenes Parciales',
    date: '23-27 de Septiembre, 2024',
    description: 'Semana de evaluación del primer parcial para todas las materias.',
    startDate: '2024-09-23',
  },
  {
    id: 'date-4',
    title: 'Vacaciones de Invierno',
    date: '20 de Diciembre, 2024 - 6 de Enero, 2025',
    description: 'Periodo vacacional de fin de año.',
    startDate: '2024-12-20',
  },
    {
    id: 'date-5',
    title: 'Periodo de Inscripciones Tardías',
    date: '5 de Agosto, 2024',
    description: 'Última oportunidad para inscribirse al semestre Agosto-Diciembre 2024.',
    startDate: '2024-08-05',
  },
];

export const allItems = [
    ...news.map(item => ({ ...item, type: 'news' as const })),
    ...events.map(item => ({ ...item, type: 'event' as const })),
    ...importantDates.map(item => ({ ...item, type: 'date' as const }))
];
