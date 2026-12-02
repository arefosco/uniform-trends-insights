'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Palette,
  Layers,
  Settings,
  Globe,
  Shirt,
  Star,
  List,
  GitCompare,
  Bell,
  Lightbulb,
  RefreshCw,
  FileText,
  BarChart3,
} from 'lucide-react';

const navItems = [
  {
    title: 'Dashboard Principal',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Dashboard Executivo',
    href: '/executive',
    icon: BarChart3,
  },
  {
    title: 'Tendências de Cores',
    href: '/colors',
    icon: Palette,
  },
  {
    title: 'Tendências de Tecidos',
    href: '/fabrics',
    icon: Layers,
  },
  {
    title: 'Silhuetas & Estilos',
    href: '/silhouettes',
    icon: Shirt,
  },
  {
    title: 'Análise Geográfica',
    href: '/geography',
    icon: Globe,
  },
  {
    title: 'Tradução para Uniformes',
    href: '/translations',
    icon: Lightbulb,
  },
  {
    title: 'Comparar',
    href: '/compare',
    icon: GitCompare,
  },
  {
    title: 'Relatórios',
    href: '/reports',
    icon: FileText,
  },
  {
    title: 'Alertas',
    href: '/alerts',
    icon: Bell,
  },
  {
    title: 'Favoritos',
    href: '/favorites',
    icon: Star,
  },
  {
    title: 'Minhas Listas',
    href: '/lists',
    icon: List,
  },
  {
    title: 'Sincronização',
    href: '/sync',
    icon: RefreshCw,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-white">
            <Image
              src="/favicon.svg"
              alt="Uniform Insights Logo"
              fill
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold">Uniform Insights</h1>
            <p className="text-xs text-slate-400">Análise de Tendências</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems?.map((item) => {
            const isActive = pathname === item?.href;
            const Icon = item?.icon;
            return (
              <Link
                key={item?.href ?? ''}
                href={item?.href ?? '/'}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                )}
              >
                {Icon && <Icon className="w-5 h-5" />}
                <span className="font-medium">{item?.title ?? ''}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-2 py-2 text-sm text-slate-400">
            <Settings className="w-4 h-4" />
            <span>Alta Gestão</span>
          </div>
          <p className="px-2 text-xs text-slate-500 mt-1">
            Dados atualizados: Hoje
          </p>
        </div>
      </div>
    </aside>
  );
}
