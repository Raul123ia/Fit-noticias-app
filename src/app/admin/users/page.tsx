
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { collection, query, getDocs, doc, updateDoc, writeBatch } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export default function AdminUsersPage() {
  const { user, userProfile, loading, db } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isFetchingUsers, setIsFetchingUsers] = useState(true);

  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast({ title: 'Acceso Denegado', description: 'No tienes permiso para ver esta página.', variant: 'destructive' });
      router.push('/admin/dashboard');
    }
  }, [user, userProfile, loading, router, toast, isAdmin]);
  
  useEffect(() => {
    if (isAdmin && db) {
      const fetchUsers = async () => {
        setIsFetchingUsers(true);
        try {
          const usersCollection = collection(db, 'users');
          const q = query(usersCollection);
          const userSnapshot = await getDocs(q);
          const userList = userSnapshot.docs.map(doc => ({...doc.data() } as UserProfile));
          setUsers(userList);
        } catch (error) {
          console.error("Error fetching users: ", error);
          toast({ title: 'Error', description: 'No se pudieron cargar los usuarios.', variant: 'destructive' });
        } finally {
          setIsFetchingUsers(false);
        }
      };
      fetchUsers();
    }
  }, [isAdmin, db, toast]);

  const handleRoleChange = async (uid: string, newRole: UserProfile['role']) => {
    if (!db) return;
    try {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, { role: newRole });
        setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: newRole } : u));
        toast({ title: 'Rol Actualizado', description: `El rol del usuario ha sido cambiado a ${newRole}.` });
    } catch (error) {
        console.error("Error updating role: ", error);
        toast({ title: 'Error', description: 'No se pudo actualizar el rol.', variant: 'destructive' });
    }
  };


  if (loading || !userProfile || !db) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Panel de Usuarios</h1>
        <Button onClick={() => router.back()} variant="outline">Volver al Dashboard</Button>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Todos los Usuarios</CardTitle>
            <CardDescription>Gestiona los roles de todos los usuarios del sistema.</CardDescription>
        </CardHeader>
        <CardContent>
            {isFetchingUsers ? <Loader2 className="h-6 w-6 animate-spin" /> :
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Carrera</TableHead>
                        <TableHead>Rol</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                {users.map((u) => (
                    <TableRow key={u.uid}>
                        <TableCell className="font-medium">{u.displayName}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>{u.career}</TableCell>
                        <TableCell>
                           {u.uid === user?.uid ? <Badge>{u.role}</Badge> :
                            <Select onValueChange={(value) => handleRoleChange(u.uid, value as UserProfile['role'])} defaultValue={u.role}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Seleccionar rol" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">user</SelectItem>
                                    <SelectItem value="collaborator">collaborator</SelectItem>
                                    <SelectItem value="admin">admin</SelectItem>
                                </SelectContent>
                            </Select>
                           }
                        </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            }
        </CardContent>
      </Card>
    </main>
  );
}
