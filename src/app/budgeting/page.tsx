'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Edit3,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { formatBRL, formatDateBR, todayISO } from '@/lib/format';

interface CompraRow {
  id: string;
  dataCompra: string;
  descricao: string;
  categoria: string;
  valor: number;
  observacoes: string | null;
}

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const CATEGORIAS = [
  { key: 'Pecas', label: 'Peças', color: '#3B82F6' },
  { key: 'Insumos', label: 'Insumos', color: '#10B981' },
  { key: 'Servicos', label: 'Serviços', color: '#F59E0B' },
  { key: 'EPIs', label: 'EPIs', color: '#CF171F' },
];

export default function BudgetingPage() {
  const now = new Date();
  const [ano, setAno] = useState(now.getFullYear());
  const [mes, setMes] = useState(now.getMonth() + 1);

  const [valorAnualPlanejado, setValorAnualPlanejado] = useState(24000);
  const [limiteMensal, setLimiteMensal] = useState(2700);
  const [gastoAcumuladoAno, setGastoAcumuladoAno] = useState(0);
  const [saldoRestanteAno, setSaldoRestanteAno] = useState(0);
  const [gastoMes, setGastoMes] = useState(0);
  const [saldoMes, setSaldoMes] = useState(0);
  const [compras, setCompras] = useState<CompraRow[]>([]);

  // Modal compra
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dataCompra, setDataCompra] = useState(todayISO());
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Pecas');
  const [valor, setValor] = useState('');
  const [observacoes, setObservacoes] = useState('');

  // Modal targets
  const [targetsModalOpen, setTargetsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/budgeting?ano=${ano}&mes=${mes}`);
    if (res.ok) {
      const json = await res.json();
      setValorAnualPlanejado(json.planejamento.valorAnualPlanejado);
      setLimiteMensal(json.planejamento.limiteMensal);
      setGastoAcumuladoAno(json.planejamento.gastoAcumuladoAno);
      setSaldoRestanteAno(json.planejamento.saldoRestanteAno);
      setGastoMes(json.planejamento.gastoMes);
      setSaldoMes(json.planejamento.saldoMes);
      setCompras(json.compras ?? []);
    }
  }, [ano, mes]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCompraModal = (c?: CompraRow) => {
    if (c) {
      setEditingId(c.id);
      setDataCompra(c.dataCompra);
      setDescricao(c.descricao);
      setCategoria(c.categoria);
      setValor(String(c.valor));
      setObservacoes(c.observacoes || '');
    } else {
      setEditingId(null);
      setDataCompra(`${ano}-${String(mes).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
      setDescricao('');
      setCategoria('Pecas');
      setValor('');
      setObservacoes('');
    }
    setModalOpen(true);
  };

  const handleSaveCompra = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/budgeting', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        dataCompra,
        descricao,
        categoria,
        valor: Number(valor),
        observacoes,
      }),
    });
    setModalOpen(false);
    setFeedback('Compra registrada com sucesso!');
    await loadData();
  };

  const handleSavePlanejamento = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await fetch('/api/budgeting', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'planejamento',
        ano,
        mes,
        valorAnualPlanejado,
        limiteMensal,
      }),
    });
    setTargetsModalOpen(false);
    setFeedback('Lançamentos e metas salvos!');
    await loadData();
  };

  const handleDeleteCompra = async (id: string) => {
    await fetch(`/api/budgeting?id=${id}`, { method: 'DELETE' });
    await loadData();
  };

  const pctMes = limiteMensal > 0 ? Math.min(100, Math.round((gastoMes / limiteMensal) * 100)) : 0;

  // Category totals for Donut chart
  const catStats = CATEGORIAS.map((cat) => {
    const total = compras
      .filter((c) => c.categoria === cat.key)
      .reduce((acc, c) => acc + c.valor, 0);
    const pct = gastoMes > 0 ? Math.round((total / gastoMes) * 100) : 0;
    return { ...cat, total, pct };
  });

  // Build SVG stroke-dasharray segments for donut
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">
              Budgeting — Controle de Gastos da Oficina
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Planejamento anual, limite mensal e compras realizadas
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTargetsModalOpen(true)}
          className="rounded-lg border border-[#3F3F46] bg-[#27272A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/5"
        >
          Ajustar Metas / Limites
        </button>
      </div>

      {feedback && (
        <div className="no-print rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Filters + 3 KPIs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4 grid grid-cols-2 gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#A1A1AA]">
              Ano de Referência
            </label>
            <select
              value={ano}
              onChange={(e) => setAno(Number(e.target.value))}
              className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs font-bold text-white"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#A1A1AA]">
              Mês Atual
            </label>
            <select
              value={mes}
              onChange={(e) => setMes(Number(e.target.value))}
              className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs font-bold text-white"
            >
              {MESES.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}/{ano}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-700 text-white">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-[#A1A1AA]">Valor Anual Planejado</p>
              <p className="text-lg font-extrabold text-white">
                {formatBRL(valorAnualPlanejado)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-[#A1A1AA]">Gasto Acumulado</p>
              <p className="text-lg font-extrabold text-white">
                {formatBRL(gastoAcumuladoAno)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-[#A1A1AA]">Saldo Restante</p>
              <p
                className={`text-lg font-extrabold ${
                  saldoRestanteAno >= 0 ? 'text-emerald-400' : 'text-[#F87171]'
                }`}
              >
                {formatBRL(saldoRestanteAno)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Progress Bar */}
      <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white">
            Progresso do Mês — {MESES[mes - 1]}/{ano}
          </span>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-[#A1A1AA]">
              Gasto no Mês: <strong className="text-white">{formatBRL(gastoMes)}</strong>
            </span>
            <span className="text-[#A1A1AA]">
              Limite do Mês:{' '}
              <strong className="text-white">{formatBRL(limiteMensal)}</strong>
            </span>
          </div>
        </div>

        <div className="relative h-6 w-full overflow-hidden rounded-lg bg-[#18181B] border border-[#3F3F46]">
          <div
            className="flex h-full items-center justify-center bg-gradient-to-r from-[#B9141A] to-[#CF171F] text-xs font-extrabold text-white transition-all"
            style={{ width: `${Math.max(8, pctMes)}%` }}
          >
            {pctMes}%
          </div>
        </div>
      </div>

      {/* Compras Realizadas Table */}
      <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
          <h2 className="text-sm font-bold text-white">Compras Realizadas</h2>
          <button
            type="button"
            onClick={() => openCompraModal()}
            className="no-print inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#CF171F]"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar Compra
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Data da Compra</th>
                <th className="px-3 py-2.5 font-semibold">Item / Descrição</th>
                <th className="px-3 py-2.5 font-semibold">Categoria</th>
                <th className="px-3 py-2.5 font-semibold">Valor</th>
                <th className="px-3 py-2.5 font-semibold">Observações</th>
                <th className="no-print px-4 py-2.5 font-semibold text-right">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {compras.map((c) => (
                <tr key={c.id} className="hover:bg-[#2D2D30]/60 transition">
                  <td className="px-4 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(c.dataCompra)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-white">
                    {c.descricao}
                  </td>
                  <td className="px-3 py-2.5 text-[#D4D4D8]">
                    {c.categoria === 'Pecas'
                      ? 'Peças'
                      : c.categoria === 'Servicos'
                      ? 'Serviços'
                      : c.categoria}
                  </td>
                  <td className="px-3 py-2.5 font-bold text-white">
                    {formatBRL(c.valor)}
                  </td>
                  <td className="px-3 py-2.5 text-[#A1A1AA]">
                    {c.observacoes || '-'}
                  </td>
                  <td className="no-print px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => openCompraModal(c)}
                      className="rounded p-1 text-[#A1A1AA] hover:text-white mr-1"
                    >
                      <Edit3 className="inline h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCompra(c.id)}
                      className="rounded p-1 text-[#A1A1AA] hover:text-[#F87171]"
                    >
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {compras.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#A1A1AA]">
                    Nenhuma compra registrada para {MESES[mes - 1]}/{ano}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Summary Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Resumo por Categoria */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-3">
          <h3 className="text-xs font-bold text-white border-b border-[#3F3F46] pb-2">
            Resumo por Categoria
          </h3>

          <div className="flex items-center gap-6">
            <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#18181B"
                strokeWidth="14"
              />
              {catStats.map((cat) => {
                if (cat.pct <= 0) return null;
                const dash = (cat.pct / 100) * circumference;
                const offset = -((cumulativePct / 100) * circumference);
                cumulativePct += cat.pct;
                return (
                  <circle
                    key={cat.key}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke={cat.color}
                    strokeWidth="14"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                  />
                );
              })}
            </svg>

            <div className="flex-1 space-y-2 text-xs">
              {catStats.map((cat) => (
                <div key={cat.key} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#D4D4D8]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.label}
                  </span>
                  <span className="font-bold text-white">
                    {cat.pct}% ({formatBRL(cat.total)})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Resumo Mensal */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 flex flex-col justify-between space-y-4">
          <h3 className="text-xs font-bold text-white border-b border-[#3F3F46] pb-2">
            Resumo Mensal
          </h3>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-[#18181B] p-3 border border-[#3F3F46]">
              <p className="text-base font-extrabold text-white">
                {formatBRL(limiteMensal)}
              </p>
              <p className="mt-1 text-[10px] text-[#A1A1AA]">Limite do Mês</p>
            </div>
            <div className="rounded-lg bg-[#18181B] p-3 border border-[#3F3F46]">
              <p className="text-base font-extrabold text-white">
                {formatBRL(gastoMes)}
              </p>
              <p className="mt-1 text-[10px] text-[#A1A1AA]">Gasto no Mês</p>
            </div>
            <div className="rounded-lg bg-[#18181B] p-3 border border-[#3F3F46]">
              <p
                className={`text-base font-extrabold ${
                  saldoMes >= 0 ? 'text-emerald-400' : 'text-[#F87171]'
                }`}
              >
                {formatBRL(saldoMes)}
              </p>
              <p className="mt-1 text-[10px] text-[#A1A1AA]">Saldo do Mês</p>
            </div>
          </div>

          <div className="no-print grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#18181B] py-2 text-xs font-bold text-white hover:bg-white/5"
            >
              <Printer className="h-3.5 w-3.5" /> Imprimir
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#18181B] py-2 text-xs font-bold text-white hover:bg-white/5"
            >
              <Download className="h-3.5 w-3.5" /> Exportar PDF
            </button>
            <button
              type="button"
              onClick={() => handleSavePlanejamento()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#B9141A] py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
            >
              <Save className="h-3.5 w-3.5" /> Salvar Lançamentos
            </button>
          </div>
        </div>
      </div>

      {/* Modal Adicionar / Editar Compra */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingId ? 'Editar Compra' : 'Adicionar Compra'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCompra} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Data *
                  </label>
                  <input
                    type="date"
                    value={dataCompra}
                    onChange={(e) => setDataCompra(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Categoria *
                  </label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Item / Descrição *
                </label>
                <input
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  required
                  placeholder="Ex: Filtro de ar"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Valor (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Observações
                </label>
                <input
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Ex: Reposição estoque"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 text-xs text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
                >
                  Salvar Compra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajustar Metas */}
      {targetsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">Metas Financeiras</h3>
              <button
                type="button"
                onClick={() => setTargetsModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSavePlanejamento} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Valor Anual Planejado (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={valorAnualPlanejado}
                  onChange={(e) => setValorAnualPlanejado(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Limite Mensal ({MESES[mes - 1]}/{ano}) (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={limiteMensal}
                  onChange={(e) => setLimiteMensal(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTargetsModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 text-xs text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white"
                >
                  Salvar Metas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
