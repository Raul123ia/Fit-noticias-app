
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
            width="100"
            height="100"
            viewBox="0 0 100 100"
            className="h-8 w-8"
          >
            <g transform="translate(0, -2)">
              <path d="M22.5,85 A15,15 0 0,1 7.5,70 V30 H22.5 V85 Z" fill="hsl(var(--muted-foreground))" />
              <path d="M37.5,85 A15,15 0 0,1 22.5,70 V30 H37.5 V85 Z" fill="hsl(var(--muted-foreground))" />
              <path d="M42.5,30 V45 H72.5 V30 H42.5 Z" fill="hsl(var(--primary))" />
              <path d="M42.5,50 V85 H57.5 V50 H42.5 Z" fill="hsl(var(--primary))" />
              <path d="M62.5,30 V85 H77.5 V30 H62.5 Z" fill="hsl(var(--primary))" />
              <path d="M64.5,42 L75.5,35" stroke="white" strokeWidth="2" />
              <path d="M64.5,50 L75.5,43" stroke="white" strokeWidth="2" />
            </g>
          </svg>
          <span className="sr-only">FIT Noticias</span>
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
                  width="100"
                  height="100"
                  viewBox="0 0 100 100"
                  className="h-8 w-8"
                >
                  <g transform="translate(0, -2)">
                    <path d="M22.5,85 A15,15 0 0,1 7.5,70 V30 H22.5 V85 Z" fill="hsl(var(--muted-foreground))" />
                    <path d="M37.5,85 A15,15 0 0,1 22.5,70 V30 H37.5 V85 Z" fill="hsl(var(--muted-foreground))" />
                    <path d="M42.5,30 V45 H72.5 V30 H42.5 Z" fill="hsl(var(--primary))" />
                    <path d="M42.5,50 V85 H57.5 V50 H42.5 Z" fill="hsl(var(--primary))" />
                    <path d="M62.5,30 V85 H77.5 V30 H62.5 Z" fill="hsl(var(--primary))" />
                    <path d="M64.5,42 L75.5,35" stroke="white" strokeWidth="2" />
                    <path d="M64.5,50 L75.5,43" stroke="white" strokeWidth="2" />
                  </g>
                </svg>
              <span className="sr-only">FIT Noticias</span>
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
