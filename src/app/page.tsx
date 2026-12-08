'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  FileText,
  Wrench,
} from 'lucide-react';
import { CompressorIcon } from '@/components/CompressorIcon';
import { formatBRL, formatDateBR } from '@/lib/format';

interface DashboardData {
  kpis: {
    compromissosHoje: number;
    locacoesAtivas: number;
    faturasPendentes: number;
    orcamentosAbertos: number;
  };
  agendaItens: Array<{
    id: string;
    data: string | null;
    hora: string | null;
    tipoServico: string;
    status: string;
    clienteNome: string | null;
    tecnico: { nome: string } | null;
    cliente: { razaoSocial: string } | null;
  }>;
  locacoesResumo: Array<{
    id: string;
    dataInicio: string;
    dataVencimento: string;
    proximaFatura: string;
    cliente: { razaoSocial: string };
    equipamento: { descricao: string };
  }>;
  faturasResumo: Array<{
    id: string;
    dataVencimento: string;
    status: string;
    cliente: { razaoSocial: string };
  }>;
  recibosResumo: Array<{
    id: string;
    dataEmissao: string;
    valor: number;
    cliente: { razaoSocial: string };
  }>;
  orcamentosResumo: Array<{
    id: string;
    equipamento: string;
    status: string;
    clienteNome: string | null;
    cliente: { razaoSocial: string } | null;
  }>;
}

const WEEKDAYS_PT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

function formatDayBadge(dateStr: string | null) {
  if (!dateStr) return { day: 'SEM', date: '--/--' };
  const d = new Date(`${dateStr}T12:00:00`);
  return {
    day: WEEKDAYS_PT[d.getDay()],
    date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
  };
}

function getStatusPill(status: string) {
  switch (status) {
    case 'salvo':
      return { label: 'Salvo', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    case 'emitido':
      return { label: 'Emitido', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
    case 'pago':
      return { label: 'Pago', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
    case 'em_analise':
      return { label: 'Em Análise', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
    case 'aberto':
      return { label: 'Aberto', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    default:
      return { label: 'Pendente', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  const getWeekLabel = (offset: number) => {
    const base = new Date();
    base.setDate(base.getDate() + offset * 7);
    const day = base.getDay();
    const mon = new Date(base);
    mon.setDate(base.getDate() - day + (day === 0 ? -6 : 1));
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const monthName = sun.toLocaleDateString('pt-BR', { month: 'long' });
    const monthCap = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    return {
      label: `${mon.getDate()} a ${sun.getDate()} de ${monthCap} de ${sun.getFullYear()}`,
      startIso: mon.toISOString().split('T')[0],
    };
  };

  const weekInfo = getWeekLabel(weekOffset);

  useEffect(() => {
    fetch(`/api/dashboard?weekStart=${weekInfo.startIso}`)
      .then((res) => res.json())
      .then(setData)
      .catch(console.error);
  }, [weekInfo.startIso]);

  const kpis = data?.kpis ?? {
    compromissosHoje: 0,
    locacoesAtivas: 0,
    faturasPendentes: 0,
    orcamentosAbertos: 0,
  };

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/agenda"
          className="flex items-center gap-4 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 transition hover:border-[#B9141A]/60"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <p className="text-3xl font-extrabold leading-none text-white">
              {kpis.compromissosHoje}
            </p>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
              Compromissos Hoje
            </p>
          </div>
        </Link>

        <Link
          href="/locacoes"
          className="flex items-center gap-4 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 transition hover:border-[#B9141A]/60"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <CompressorIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-3xl font-extrabold leading-none text-white">
              {kpis.locacoesAtivas}
            </p>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA]">Locações Ativas</p>
          </div>
        </Link>

        <Link
          href="/faturas"
          className="flex items-center gap-4 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 transition hover:border-[#B9141A]/60"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-3xl font-extrabold leading-none text-white">
              {kpis.faturasPendentes}
            </p>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
              Faturas Pendentes
            </p>
          </div>
        </Link>

        <Link
          href="/orcamentos"
          className="flex items-center gap-4 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 transition hover:border-[#B9141A]/60"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <p className="text-3xl font-extrabold leading-none text-white">
              {kpis.orcamentosAbertos}
            </p>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
              Orçamentos em Aberto
            </p>
          </div>
        </Link>
      </div>

      {/* Middle Row: Agenda Técnica + Locações */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Agenda Técnica Widget */}
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#CF171F]" />
              <h2 className="text-sm font-bold text-white">Agenda Técnica</h2>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#D4D4D8]">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="rounded p-1 hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-medium">{weekInfo.label}</span>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="rounded p-1 hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#3F3F46]">
            {(data?.agendaItens ?? []).slice(0, 5).map((item) => {
              const badge = formatDayBadge(item.data);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#2D2D30]/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#B9141A] text-white leading-tight">
                      <span className="text-[10px] font-bold uppercase">{badge.day}</span>
                      <span className="text-[11px] font-extrabold">{badge.date}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        Técnico: {item.tecnico?.nome || 'A definir'}
                      </p>
                      <p className="truncate text-[11px] text-[#A1A1AA]">
                        {item.tipoServico}
                        {item.clienteNome || item.cliente?.razaoSocial
                          ? ` · ${item.clienteNome || item.cliente?.razaoSocial}`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4D4D8] shrink-0">
                    <Clock className="h-3.5 w-3.5 text-[#A1A1AA]" />
                    {item.hora || '--:--'}
                  </div>
                </div>
              );
            })}
            {(data?.agendaItens?.length ?? 0) === 0 && (
              <div className="px-4 py-10 text-center text-xs text-[#A1A1AA]">
                Nenhum atendimento agendado para este período.
              </div>
            )}
          </div>
        </section>

        {/* Locações Summary Table */}
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
            <div className="flex items-center gap-2">
              <CompressorIcon className="h-4 w-4 text-[#CF171F]" />
              <h2 className="text-sm font-bold text-white">Locações</h2>
            </div>
            <Link
              href="/locacoes"
              className="inline-flex items-center gap-1 rounded-md bg-[#B9141A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#CF171F]"
            >
              Ver Todas <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Cliente</th>
                  <th className="px-3 py-2.5 font-semibold">Equipamento</th>
                  <th className="px-3 py-2.5 font-semibold">Início</th>
                  <th className="px-3 py-2.5 font-semibold">Vencimento</th>
                  <th className="px-4 py-2.5 font-semibold">Próx. Fatura</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {(data?.locacoesResumo ?? []).map((loc) => (
                  <tr key={loc.id} className="hover:bg-[#2D2D30]/60 transition">
                    <td className="px-4 py-3 font-medium text-white max-w-[140px] truncate">
                      {loc.cliente.razaoSocial}
                    </td>
                    <td className="px-3 py-3 text-[#D4D4D8] max-w-[140px] truncate">
                      {loc.equipamento.descricao}
                    </td>
                    <td className="px-3 py-3 text-[#A1A1AA]">
                      {formatDateBR(loc.dataInicio)}
                    </td>
                    <td className="px-3 py-3 text-[#A1A1AA]">
                      {formatDateBR(loc.dataVencimento)}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#F87171]">
                      {formatDateBR(loc.proximaFatura)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Bottom 3 Quick-Access Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Faturas de Locação */}
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-[#CF171F]" />
              <h3 className="text-xs font-bold text-white">Faturas de Locação</h3>
            </div>
            <Link
              href="/faturas"
              className="inline-flex items-center gap-1 rounded bg-[#B9141A] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#CF171F]"
            >
              Nova Fatura <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <table className="w-full text-left text-[11px]">
            <thead className="border-b border-[#3F3F46] text-[#A1A1AA]">
              <tr>
                <th className="px-3 py-2 font-semibold">Cliente</th>
                <th className="px-2 py-2 font-semibold">Vencimento</th>
                <th className="px-3 py-2 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {(data?.faturasResumo ?? []).map((fat) => {
                const st = getStatusPill(fat.status);
                return (
                  <tr key={fat.id}>
                    <td className="px-3 py-2.5 font-medium text-white max-w-[130px] truncate">
                      {fat.cliente.razaoSocial}
                    </td>
                    <td className="px-2 py-2.5 text-[#A1A1AA]">
                      {formatDateBR(fat.dataVencimento)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Recibos */}
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#CF171F]" />
              <h3 className="text-xs font-bold text-white">Recibos</h3>
            </div>
            <Link
              href="/recibos"
              className="inline-flex items-center gap-1 rounded bg-[#B9141A] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#CF171F]"
            >
              Novo Recibo <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <table className="w-full text-left text-[11px]">
            <thead className="border-b border-[#3F3F46] text-[#A1A1AA]">
              <tr>
                <th className="px-3 py-2 font-semibold">Cliente</th>
                <th className="px-2 py-2 font-semibold">Data</th>
                <th className="px-3 py-2 font-semibold text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {(data?.recibosResumo ?? []).map((rec) => (
                <tr key={rec.id}>
                  <td className="px-3 py-2.5 font-medium text-white max-w-[130px] truncate">
                    {rec.cliente.razaoSocial}
                  </td>
                  <td className="px-2 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(rec.dataEmissao)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-white">
                    {formatBRL(rec.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Orçamentos de Oficina */}
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#CF171F]" />
              <h3 className="text-xs font-bold text-white">Orçamentos de Oficina</h3>
            </div>
            <Link
              href="/orcamentos"
              className="inline-flex items-center gap-1 rounded bg-[#B9141A] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#CF171F]"
            >
              Novo Orçamento <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <table className="w-full text-left text-[11px]">
            <thead className="border-b border-[#3F3F46] text-[#A1A1AA]">
              <tr>
                <th className="px-3 py-2 font-semibold">Cliente</th>
                <th className="px-2 py-2 font-semibold">Equipamento</th>
                <th className="px-3 py-2 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {(data?.orcamentosResumo ?? []).map((orc) => {
                const st = getStatusPill(orc.status);
                return (
                  <tr key={orc.id}>
                    <td className="px-3 py-2.5 font-medium text-white max-w-[110px] truncate">
                      {orc.clienteNome || orc.cliente?.razaoSocial || '-'}
                    </td>
                    <td className="px-2 py-2.5 text-[#A1A1AA] max-w-[100px] truncate">
                      {orc.equipamento}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
