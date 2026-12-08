'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('alisson@g2acompressores.com');
  const [password, setPassword] = useState('g2a2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erro ao autenticar.');
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Falha de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#18181B] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#3F3F46] bg-[#27272A] p-7 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 rounded-xl bg-white px-4 py-2 shadow-lg">
            <img
              src="/images/g2a-logo.png"
              alt="G2A Compressores"
              className="h-14 w-auto object-contain"
            />
          </div>
          <h1 className="text-xl font-extrabold text-white">Sistema Interno</h1>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Gestão e Controle da Empresa — G2A Compressores
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-[#B9141A]/40 bg-[#B9141A]/15 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]">
              E-mail Corporativo
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-[#B9141A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]">
              Senha de Acesso
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-[#B9141A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B9141A] py-2.5 text-sm font-bold text-white shadow-lg shadow-[#B9141A]/25 transition hover:bg-[#CF171F] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Entrando...' : 'Entrar no Sistema'}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-[#3F3F46] bg-[#18181B]/70 p-3 text-[11px] text-[#A1A1AA]">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Credencial padrão pré-preenchida
          </p>
          <p className="mt-1">
            Admin: <span className="text-white">alisson@g2acompressores.com</span> · Senha:{' '}
            <span className="text-white">g2a2026</span>
          </p>
        </div>
      </div>
    </div>
  );
}
