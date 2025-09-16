'use client';

import { useEventAttendees } from '@/hooks/use-event-attendance';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface EventAttendeesListProps {
    eventId: string;
}

export default function EventAttendeesList({ eventId }: EventAttendeesListProps) {
    const { attendees, loading } = useEventAttendees(eventId);

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Users className="h-6 w-6" />
                    Lista de Asistentes
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex justify-center items-center py-4">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : attendees.length > 0 ? (
                    <ul className="space-y-3">
                        {attendees.map(attendee => (
                            <li key={attendee.uid} className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={attendee.photoURL || undefined} alt={attendee.displayName} />
                                    <AvatarFallback>{attendee.displayName?.[0].toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{attendee.displayName}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground text-center py-4">Aún no hay asistentes confirmados.</p>
                )}
            </CardContent>
        </Card>
    );
}
