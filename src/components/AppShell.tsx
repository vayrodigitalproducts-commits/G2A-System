'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Calendar,
  ClipboardList,
  Clock,
  Cog,
  DollarSign,
  FileText,
  Home,
  LogOut,
  Menu,
  Minus,
  Settings,
  Square,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { CompressorIcon } from './CompressorIcon';
import type { SessionUsuario } from '@/lib/auth';

const NAV_ITEMS = [
  { href: '/', label: 'Início', icon: Home },
  { href: '/agenda', label: 'Agenda Técnica', icon: Calendar },
  { href: '/locacoes', label: 'Locações', icon: CompressorIcon },
  { href: '/faturas', label: 'Faturas de Locação', icon: DollarSign },
  { href: '/recibos', label: 'Recibos', icon: FileText },
  { href: '/orcamentos', label: 'Orçamentos de Oficina', icon: Wrench },
  { href: '/oficina', label: 'Equipamentos em Oficina', icon: Cog },
  { href: '/requisicoes', label: 'Requisição de Oficina', icon: ClipboardList },
  { href: '/budgeting', label: 'Budgeting', icon: BarChart3 },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
];

export function AppShell({
  user,
  children,
}: {
  user: SessionUsuario | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [nowStr, setNowStr] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const date = now.toLocaleDateString('pt-BR');
      const time = now.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setNowStr(`${date} · ${time}`);
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  // Login screen renders standalone without shell
  if (pathname === '/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] text-white">
      {/* Top Industrial Header */}
      <header className="no-print relative flex h-24 shrink-0 items-center justify-between overflow-hidden border-b border-[#3F3F46] bg-[#141417] px-4 lg:px-6">
        {/* Right-side Industrial Facade Photo Banner */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] overflow-hidden md:block">
          <img
            src="/images/header-fachada-bg.jpg"
            alt="Fachada G2A Compressores"
            className="h-full w-full object-cover object-[center_35%] opacity-65 grayscale-[25%] contrast-115 brightness-90"
          />
          {/* Left-to-right dark fade */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141417] via-[#141417]/30 to-[#141417]/85" />
          {/* Diagonal industrial red & dark-gray slash */}
          <div className="absolute inset-y-0 left-12 w-12 -skew-x-[28deg] bg-[#27272A]/85 border-r border-white/10" />
          <div className="absolute inset-y-0 left-24 w-3 -skew-x-[28deg] bg-[#B9141A] shadow-[0_0_20px_rgba(185,20,26,0.75)]" />
        </div>

        {/* Left: Mobile Menu + Transparent Logo + Red Divider + Title */}
        <div className="relative z-10 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-[#3F3F46] bg-[#27272A] p-2 text-[#A1A1AA] hover:text-white lg:hidden"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center">
            <img
              src="/images/g2a-logo-dark.png"
              alt="G2A Compressores"
              className="h-14 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]"
            />
          </Link>

          <div className="hidden h-11 w-px bg-gradient-to-b from-transparent via-[#B9141A] to-transparent sm:block" />

          <div className="hidden sm:block">
            <h1 className="text-xl font-extrabold tracking-tight text-white leading-tight">
              Sistema Interno
            </h1>
            <p className="text-xs italic text-[#D4D4D8]">
              Gestão e Controle da Empresa
            </p>
          </div>
        </div>

        {/* Right: Logged-in User + Window Controls */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#18181B]/80 px-3 py-1.5 backdrop-blur-md">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3F3F46] text-white">
              <User className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold text-white">
                {user?.nome || 'Alisson Castro'}
              </p>
              <p className="text-[10px] text-[#A1A1AA]">
                {user?.cargo || 'Administrador'}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[#A1A1AA]">
            <span className="flex h-6 w-6 items-center justify-center rounded hover:bg-white/10">
              <Minus className="h-3.5 w-3.5" />
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded hover:bg-white/10">
              <Square className="h-3 w-3" />
            </span>
            <button
              type="button"
              onClick={handleLogout}
              title="Sair do sistema"
              className="flex h-6 w-6 items-center justify-center rounded hover:bg-[#B9141A] hover:text-white transition"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Middle: Sidebar + Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside
          className={`no-print ${
            mobileMenuOpen ? 'fixed inset-y-20 left-0 z-50 flex' : 'hidden'
          } w-60 shrink-0 flex-col justify-between border-r border-[#3F3F46] bg-[#1D1D20] lg:static lg:flex`}
        >
          <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition ${
                    active
                      ? 'bg-[#B9141A] font-bold text-white shadow-md shadow-[#B9141A]/25'
                      : 'text-[#D4D4D8] hover:bg-[#2D2D30] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-[#A1A1AA]'}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-[#D4D4D8] transition hover:bg-[#B9141A]/15 hover:text-[#F87171]"
            >
              <LogOut className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
              <span>Sair</span>
            </button>
          </nav>

          {/* Sidebar Institutional Slogan */}
          <div className="border-t border-[#3F3F46] p-4">
            <div className="rounded-xl border border-[#3F3F46] bg-[#27272A]/80 p-3.5">
              <p className="text-xs font-semibold leading-relaxed text-[#E4E4E7]">
                Qualidade,
                <br />
                Performance e{' '}
                <span className="font-bold text-[#CF171F]">Confiança</span> em cada
                solução.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto bg-[#18181B] p-4 lg:p-6">
          {children}
        </main>
      </div>

      {/* Bottom Status Bar */}
      <footer className="no-print flex h-9 shrink-0 items-center justify-between border-t border-[#3F3F46] bg-[#141417] px-4 text-[11px] text-[#A1A1AA]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Sistema Online
          </span>
          <span className="text-[#3F3F46]">|</span>
          <span className="hidden sm:flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#A1A1AA]" />
            {nowStr || '--/--/---- · --:--'}
          </span>
          <span className="hidden md:inline text-[#3F3F46]">|</span>
          <span className="hidden md:inline font-medium text-[#D4D4D8]">
            G2A Compressores &amp; Manutenção
          </span>
        </div>

        <p className="truncate text-[11px]">
          Sempre ao seu lado, mantendo sua produção{' '}
          <span className="font-semibold italic text-[#CF171F]">em movimento.</span>
        </p>
      </footer>
    </div>
  );
}
