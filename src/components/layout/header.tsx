'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Newspaper, Calendar as CalendarIcon, Bookmark, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const links = [
  { href: '/dashboard', label: 'Resumen', icon: LayoutDashboard },
  { href: '/news', label: 'Noticias', icon: Newspaper },
  { href: '/events', label: 'Eventos', icon: CalendarIcon },
  { href: '/calendar', label: 'Calendario', icon: CalendarIcon },
  { href: '/saved', label: 'Guardados', icon: Bookmark },
];

export default function Header() {
  const pathname = usePathname();
  const { user, userProfile, signOut, loading } = useAuth();
  const isAdminOrCollaborator = userProfile?.role === 'admin' || userProfile?.role === 'collaborator';

  // Do not render header on auth pages
  if (pathname === '/login' || pathname === '/register' || pathname === '/admin/login') {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold md:text-base">
          <svg
            width="32"
            height="32"
            viewBox="0 0 100 100"
            className="h-8 w-8"
            xmlns="http://www.w3.org/2000/svg"
            >
            <path d="M21.8,91.3L21.8,91.3L5.6,75.1c-1.1-1.1-1.1-2.8,0-3.9l16.2-16.2c1.1-1.1,2.8-1.1,3.9,0l16.2,16.2c1.1,1.1,1.1,2.8,0,3.9L25.7,91.3C24.6,92.4,22.9,92.4,21.8,91.3z" fill="#D9D9D9"/>
            <path d="M43.6,8.7L43.6,8.7L27.4,24.9c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2c1.1-1.1,1.1-2.8,0-3.9L47.5,8.7C46.4,7.6,44.7,7.6,43.6,8.7z" fill="#D9D9D9"/>
            <path d="M75.1,5.6L75.1,5.6L58.9,21.8c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2c1.1-1.1,1.1-2.8,0-3.9L79,5.6C77.9,4.5,76.2,4.5,75.1,5.6z" fill="#D9D9D9"/>
            <path d="M91.3,75.1L91.3,75.1L75.1,58.9c-1.1-1.1-2.8-1.1-3.9,0L55,75.1c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2C92.4,77.9,92.4,76.2,91.3,75.1z" fill="#D9D9D9"/>
            <path d="M8.7,43.6L8.7,43.6L24.9,27.4c1.1-1.1,2.8-1.1,3.9,0l16.2,16.2c1.1,1.1,1.1,2.8,0,3.9L28.8,63.7c-1.1,1.1-2.8,1.1-3.9,0L8.7,47.5C7.6,46.4,7.6,44.7,8.7,43.6z" fill="#D9D9D9"/>
            <g fill="hsl(var(--primary))">
                <path d="M41.4,41.9L25,41.9v-7.1h24.8v-7.3H25V20h25v-7.1H17.8v55.8h7.1V50.1h13.2L41.4,41.9z"/>
                <path d="M82.2,68.7h-7.1l-0.1-41h-8.7l-15.3,18v7.2h20.6v7.1H50.8v16.1h31.4V68.7z"/>
            </g>
          </svg>
          <span className="font-bold text-lg">Ingeniería</span>
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'transition-colors hover:text-foreground',
              (pathname === link.href || (link.href === '/dashboard' && pathname === '/')) ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {link.label}
          </Link>
        ))}
        {isAdminOrCollaborator && (
            <Link
                href="/admin/dashboard"
                className={cn(
                'transition-colors hover:text-foreground',
                pathname.startsWith('/admin') ? 'text-foreground' : 'text-muted-foreground'
                )}
            >
                Admin
            </Link>
        )}
      </nav>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="sr-only">Menú Principal</SheetTitle>
          </SheetHeader>
          <nav className="grid gap-6 text-lg font-medium">
            <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold">
               <svg
                  width="32"
                  height="32"
                  viewBox="0 0 100 100"
                  className="h-8 w-8"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M21.8,91.3L21.8,91.3L5.6,75.1c-1.1-1.1-1.1-2.8,0-3.9l16.2-16.2c1.1-1.1,2.8-1.1,3.9,0l16.2,16.2c1.1,1.1,1.1,2.8,0,3.9L25.7,91.3C24.6,92.4,22.9,92.4,21.8,91.3z" fill="#D9D9D9"/>
                  <path d="M43.6,8.7L43.6,8.7L27.4,24.9c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2c1.1-1.1,1.1,2.8,0-3.9L47.5,8.7C46.4,7.6,44.7,7.6,43.6,8.7z" fill="#D9D9D9"/>
                  <path d="M75.1,5.6L75.1,5.6L58.9,21.8c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2c1.1-1.1,1.1-2.8,0-3.9L79,5.6C77.9,4.5,76.2,4.5,75.1,5.6z" fill="#D9D9D9"/>
                  <path d="M91.3,75.1L91.3,75.1L75.1,58.9c-1.1-1.1-2.8-1.1-3.9,0L55,75.1c-1.1,1.1-1.1,2.8,0,3.9l16.2,16.2c1.1,1.1,2.8,1.1,3.9,0l16.2-16.2C92.4,77.9,92.4,76.2,91.3,75.1z" fill="#D9D9D9"/>
                  <path d="M8.7,43.6L8.7,43.6L24.9,27.4c1.1-1.1,2.8-1.1,3.9,0l16.2,16.2c1.1,1.1,1.1,2.8,0,3.9L28.8,63.7c-1.1,1.1-2.8,1.1-3.9,0L8.7,47.5C7.6,46.4,7.6,44.7,8.7,43.6z" fill="#D9D9Dgeay"/>
                  <g fill="hsl(var(--primary))">
                      <path d="M41.4,41.9L25,41.9v-7.1h24.8v-7.3H25V20h25v-7.1H17.8v55.8h7.1V50.1h13.2L41.4,41.9z"/>
                      <path d="M82.2,68.7h-7.1l-0.1-41h-8.7l-15.3,18v7.2h20.6v7.1H50.8v16.1h31.4V68.7z"/>
                  </g>
                </svg>
              <span className="font-bold">Ingeniería</span>
            </Link>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'hover:text-foreground',
                  (pathname === link.href || (link.href === '/dashboard' && pathname === '/')) ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
             {isAdminOrCollaborator && (
                <Link
                    href="/admin/dashboard"
                    className={cn(
                    'hover:text-foreground',
                    pathname.startsWith('/admin') ? 'text-foreground' : 'text-muted-foreground'
                    )}
                >
                    Admin
                </Link>
            )}
          </nav>
        </SheetContent>
      </Sheet>

       <div className="flex items-center gap-4">
        {loading ? (
          <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
        ) : user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photoURL || undefined} alt={userProfile?.displayName || user.email || ''} />
                  <AvatarFallback>{userProfile?.displayName?.[0].toUpperCase() || user.email?.[0].toUpperCase()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userProfile?.displayName || 'Usuario'}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
               {isAdminOrCollaborator && (
                <DropdownMenuItem asChild>
                  <Link href="/admin/dashboard">
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Panel de Admin</span>
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Cerrar sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild>
            <Link href="/login">Iniciar Sesión</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
