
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
            width="80"
            height="32"
            viewBox="0 0 160 60"
            className="h-8"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 54.5C20 52.0147 22.0147 50 24.5 50H32V0H20V54.5Z"
              fill="hsl(var(--muted-foreground))"
            />
            <path
              d="M2 59C2 56.2386 4.23858 54 7 54H12V0H2V59Z"
              fill="hsl(var(--muted-foreground))"
            />
            <path
              d="M96 0H37V12H84V22H37V34H84V45H37V59H96V0Z"
              fill="hsl(var(--primary))"
            />
            <path d="M101 0H118V59H101V0Z" fill="hsl(var(--primary))" />
            <path
              d="M101.03 23.52L117.97 10.48"
              stroke="white"
              strokeWidth="3"
            />
            <path
              d="M101.03 33.52L117.97 20.48"
              stroke="white"
              strokeWidth="3"
            />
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
                  width="80"
                  height="32"
                  viewBox="0 0 160 60"
                  className="h-8"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20 54.5C20 52.0147 22.0147 50 24.5 50H32V0H20V54.5Z"
                    fill="hsl(var(--muted-foreground))"
                  />
                  <path
                    d="M2 59C2 56.2386 4.23858 54 7 54H12V0H2V59Z"
                    fill="hsl(var(--muted-foreground))"
                  />
                  <path
                    d="M96 0H37V12H84V22H37V34H84V45H37V59H96V0Z"
                    fill="hsl(var(--primary))"
                  />
                  <path d="M101 0H118V59H101V0Z" fill="hsl(var(--primary))" />
                  <path
                    d="M101.03 23.52L117.97 10.48"
                    stroke="white"
                    strokeWidth="3"
                  />
                  <path
                    d="M101.03 33.52L117.97 20.48"
                    stroke="white"
                    strokeWidth="3"
                  />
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

    