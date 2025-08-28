'use client';

import { usePathname } from 'next/navigation';
import { Newspaper, Calendar, Milestone, Lightbulb, Bookmark, Building2 } from 'lucide-react';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import Link from 'next/link';

const links = [
  { href: '/', label: 'Noticias', icon: Newspaper },
  { href: '/events', label: 'Eventos', icon: Calendar },
  { href: '/dates', label: 'Fechas Importantes', icon: Milestone },
  { href: '/recommendations', label: 'Recomendaciones AI', icon: Lightbulb },
  { href: '/saved', label: 'Guardados', icon: Bookmark },
];

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><text x="5" y="18" fontSize="16" fill="white" fontFamily="Arial, sans-serif" fontWeight="bold">FIT</text></svg>
            </div>
            <div className="flex flex-col">
                <h1 className="text-lg font-bold tracking-tight">FIT Noticias</h1>
                <p className="text-xs text-muted-foreground">Ingeniería Tampico</p>
            </div>
        </Link>
      </SidebarHeader>
      <SidebarMenu className="flex-1">
        {links.map((link) => (
          <SidebarMenuItem key={link.href}>
            <Link href={link.href} passHref legacyBehavior>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                tooltip={link.label}
              >
                <a>
                    <link.icon className="h-5 w-5" />
                    <span>{link.label}</span>
                </a>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter className="p-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Facultad de Ingeniería Tampico
      </SidebarFooter>
    </>
  );
}
