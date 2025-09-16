
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Trash2, Edit } from 'lucide-react';
import { collection, query, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { UserProfile, Career } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

export default function AdminUsersPage() {
  const { user, userProfile, loading, db } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isFetchingUsers, setIsFetchingUsers] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isAdmin = userProfile?.role === 'admin';

  const fetchUsers = async () => {
    if (isAdmin && db) {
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
    }
  };

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast({ title: 'Acceso Denegado', description: 'No tienes permiso para ver esta página.', variant: 'destructive' });
      router.push('/admin/dashboard');
    }
  }, [user, userProfile, loading, router, toast, isAdmin]);
  
  useEffect(() => {
    fetchUsers();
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

  const handleEditUser = (user: UserProfile) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleUpdateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !selectedUser) return;

    setIsSubmitting(true);
    const updatedData = {
        displayName: e.currentTarget.displayName.value,
        career: e.currentTarget.career.value as Career,
        role: e.currentTarget.role.value as UserProfile['role'],
    };

    try {
        const userRef = doc(db, 'users', selectedUser.uid);
        await updateDoc(userRef, updatedData);
        toast({ title: 'Usuario Actualizado', description: 'Los datos del usuario han sido actualizados.' });
        setIsDialogOpen(false);
        fetchUsers(); // Refresh user list
    } catch (error) {
        console.error("Error updating user: ", error);
        toast({ title: 'Error', description: 'No se pudo actualizar el usuario.', variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleDeleteUser = async (uid: string) => {
    if (!db) return;
    
    // For now, we will just delete from Firestore. Deleting from Auth requires Admin SDK.
    // This is a placeholder for a future Cloud Function.
    try {
        const userRef = doc(db, 'users', uid);
        await deleteDoc(userRef);
        toast({ title: 'Usuario Eliminado', description: 'El usuario ha sido eliminado de Firestore.' });
        fetchUsers(); // Refresh user list
    } catch (error) {
        console.error("Error deleting user: ", error);
        toast({ title: 'Error', description: 'No se pudo eliminar el usuario.', variant: 'destructive' });
    }
  };

  if (loading || !userProfile || !db) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
        <Button onClick={() => router.back()} variant="outline">Volver al Dashboard</Button>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Todos los Usuarios</CardTitle>
            <CardDescription>Gestiona los roles y datos de todos los usuarios del sistema.</CardDescription>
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
                        <TableHead className="text-right">Acciones</TableHead>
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
                             <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge>
                           }
                        </TableCell>
                        <TableCell className="text-right">
                           {u.uid !== user?.uid && (
                            <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEditUser(u)}>
                                    <Edit className="h-4 w-4" />
                                    <span className="sr-only">Editar</span>
                                </Button>
                                 <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Eliminar</span>
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Esta acción es irreversible. Se eliminará el perfil de usuario de la base de datos.
                                            La cuenta de autenticación permanecerá.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteUser(u.uid)} className="bg-destructive hover:bg-destructive/90">
                                            Sí, eliminar usuario
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                           )}
                        </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            }
        </CardContent>
      </Card>
      
       <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Editar Usuario</DialogTitle>
                    <DialogDescription>
                        Modifica los datos del usuario. Haz clic en guardar para aplicar los cambios.
                    </DialogDescription>
                </DialogHeader>
                {selectedUser && (
                <form onSubmit={handleUpdateUser}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="displayName" className="text-right">Nombre</Label>
                            <Input id="displayName" name="displayName" defaultValue={selectedUser.displayName} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">Email</Label>
                            <Input id="email" name="email" defaultValue={selectedUser.email} className="col-span-3" disabled />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="career" className="text-right">Carrera</Label>
                            <Select name="career" defaultValue={selectedUser.career}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Selecciona una carrera" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sistemas">Ingeniería de Sistemas Computacionales</SelectItem>
                                    <SelectItem value="negocios">Ingeniería en Negocios y Gestión Empresarial</SelectItem>
                                    <SelectItem value="industrial">Ingeniería Industrial</SelectItem>
                                    <SelectItem value="civil">Ingeniería Civil</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">Rol</Label>
                            <Select name="role" defaultValue={selectedUser.role}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Selecciona un rol" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">user</SelectItem>
                                    <SelectItem value="collaborator">collaborator</SelectItem>
                                    <SelectItem value="admin">admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Guardar Cambios
                        </Button>
                    </DialogFooter>
                </form>
                )}
            </DialogContent>
        </Dialog>
    </main>
  );
}

    