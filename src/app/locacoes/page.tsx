'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  Eye,
  Filter,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { CompressorIcon } from '@/components/CompressorIcon';
import { addExactDays, daysUntil, formatBRL, formatDateBR, todayISO } from '@/lib/format';

interface ClienteItem {
  id: string;
  razaoSocial: string;
}

interface EquipamentoItem {
  id: string;
  descricao: string;
}

interface LocacaoRow {
  id: string;
  numeroLocacao: string;
  clienteId: string;
  equipamentoId: string;
  dataInicio: string;
  dataVencimento: string;
  proximaFatura: string;
  valorMensal: number;
  status: string;
  cliente: ClienteItem;
  equipamento: EquipamentoItem;
}

function getLocacaoBadge(status: string) {
  switch (status) {
    case 'ativo':
      return { label: 'Ativo', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    case 'a_vencer':
      return { label: 'A vencer', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    case 'vencido':
      return { label: 'Vencido', cls: 'bg-[#B9141A]/25 text-[#F87171] border-[#B9141A]/40' };
    default:
      return { label: 'Encerrado', cls: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30' };
  }
}

export default function LocacoesPage() {
  const [locacoes, setLocacoes] = useState<LocacaoRow[]>([]);
  const [clientes, setClientes] = useState<ClienteItem[]>([]);
  const [equipamentos, setEquipamentos] = useState<EquipamentoItem[]>([]);
  const [kpis, setKpis] = useState({
    contratosAtivos: 0,
    vencem30Dias: 0,
    vencido: 0,
    receitaMensalPrevista: 0,
  });
  const [proximosVencimentos, setProximosVencimentos] = useState<LocacaoRow[]>([]);
  const [contratosVencidos, setContratosVencidos] = useState<LocacaoRow[]>([]);

  // Filters
  const [q, setQ] = useState('');
  const [clienteFilter, setClienteFilter] = useState('all');
  const [equipamentoFilter, setEquipamentoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [numeroLocacao, setNumeroLocacao] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [equipamentoId, setEquipamentoId] = useState('');
  const [dataInicio, setDataInicio] = useState(todayISO());
  const [dataVencimento, setDataVencimento] = useState(todayISO());
  const [proximaFatura, setProximaFatura] = useState(todayISO());
  const [valorMensal, setValorMensal] = useState('2500');
  const [status, setStatus] = useState('ativo');
  const [viewItem, setViewItem] = useState<LocacaoRow | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Cadastrar Cliente
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [savingClient, setSavingClient] = useState(false);
  const [clientForm, setClientForm] = useState({
    razaoSocial: '',
    cnpjCpf: '',
    ie: '',
    endereco: '',
    bairro: '',
    cidade: '',
    uf: 'SP',
    cep: '',
    telefone: '',
    contratoAtivo: true,
  });

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (clienteFilter !== 'all') params.set('clienteId', clienteFilter);
    if (equipamentoFilter !== 'all') params.set('equipamentoId', equipamentoFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);

    const res = await fetch(`/api/locacoes?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setLocacoes(json.locacoes ?? []);
      setClientes(json.clientes ?? []);
      setEquipamentos(json.equipamentos ?? []);
      setKpis(json.kpis);
      setProximosVencimentos(json.proximosVencimentos ?? []);
      setContratosVencidos(json.contratosVencidos ?? []);
    }
  }, [q, clienteFilter, equipamentoFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (item?: LocacaoRow) => {
    if (item) {
      setEditingId(item.id);
      setNumeroLocacao(item.numeroLocacao);
      setClienteId(item.clienteId);
      setEquipamentoId(item.equipamentoId);
      setDataInicio(item.dataInicio);
      setDataVencimento(item.dataVencimento);
      setProximaFatura(item.proximaFatura);
      setValorMensal(String(item.valorMensal));
      setStatus(item.status);
    } else {
      const today = todayISO();
      setEditingId(null);
      setNumeroLocacao(`000${Math.floor(1190 + Math.random() * 800)}`);
      setClienteId(clientes[0]?.id || '');
      setEquipamentoId(equipamentos[0]?.id || '');
      setDataInicio(today);
      setDataVencimento(addExactDays(today, 180));
      // 30 dias corridos contando a data de início (inclusivo)
      setProximaFatura(addExactDays(today, 29));
      setValorMensal('2500');
      setStatus('ativo');
    }
    setModalOpen(true);
  };

  const handleExecutarFatura = async (loc: LocacaoRow) => {
    const res = await fetch('/api/locacoes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: loc.id, action: 'executar_fatura' }),
    });
    if (res.ok) {
      const json = await res.json();
      setFeedback(
        `Fatura executada! Baseado no vencimento (${formatDateBR(
          loc.proximaFatura
        )}), próximo vencimento de ${loc.cliente.razaoSocial}: ${formatDateBR(
          json.locacao.proximaFatura
        )}.`
      );
      await loadData();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingId ? 'PATCH' : 'POST';
    await fetch('/api/locacoes', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        numeroLocacao,
        clienteId,
        equipamentoId,
        dataInicio,
        dataVencimento,
        proximaFatura,
        valorMensal: Number(valorMensal),
        status,
      }),
    });
    setModalOpen(false);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/locacoes?id=${id}`, { method: 'DELETE' });
    await loadData();
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingClient(true);
    try {
      const res = await fetch('/api/configuracoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'cliente', data: clientForm }),
      });
      if (res.ok) {
        const json = await res.json();
        setClientModalOpen(false);
        setFeedback(`Cliente "${clientForm.razaoSocial}" cadastrado com sucesso!`);
        if (json.cliente?.id) {
          setClienteId(json.cliente.id);
        }
        setClientForm({
          razaoSocial: '',
          cnpjCpf: '',
          ie: '',
          endereco: '',
          bairro: '',
          cidade: '',
          uf: 'SP',
          cep: '',
          telefone: '',
          contratoAtivo: true,
        });
        await loadData();
      }
    } finally {
      setSavingClient(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <CompressorIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">Locações</h1>
            <p className="text-xs text-[#A1A1AA]">
              Controle dos contratos de locação de compressores (ciclo exato de 30 dias)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setClientModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F]"
          >
            <UserPlus className="h-4 w-4" />
            Cadastrar Cliente
          </button>

          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F]"
          >
            <Plus className="h-4 w-4" />
            Novo Contrato
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-emerald-200 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-3.5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F]">
            <CompressorIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{kpis.contratosAtivos}</p>
            <p className="text-xs text-[#A1A1AA]">Contratos Ativos</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{kpis.vencem30Dias}</p>
            <p className="text-xs text-[#A1A1AA]">Vencem em 30 dias</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#F87171]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{kpis.vencido}</p>
            <p className="text-xs text-[#A1A1AA]">Vencido</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">
              {formatBRL(kpis.receitaMensalPrevista)}
            </p>
            <p className="text-xs text-[#A1A1AA]">Receita Mensal Prevista</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar cliente, contrato ou equipamento..."
            className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-[#B9141A]"
          />
        </div>

        <select
          value={clienteFilter}
          onChange={(e) => setClienteFilter(e.target.value)}
          className="md:col-span-3 rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
        >
          <option value="all">Todos os Clientes</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.razaoSocial}
            </option>
          ))}
        </select>

        <select
          value={equipamentoFilter}
          onChange={(e) => setEquipamentoFilter(e.target.value)}
          className="md:col-span-3 rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
        >
          <option value="all">Todos os Equipamentos</option>
          {equipamentos.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.descricao}
            </option>
          ))}
        </select>

        <div className="md:col-span-2 flex items-center gap-1.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
          >
            <option value="all">Todos os Status</option>
            <option value="ativo">Ativo</option>
            <option value="a_vencer">A vencer</option>
            <option value="vencido">Vencido</option>
            <option value="encerrado">Encerrado</option>
          </select>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#3F3F46] bg-[#18181B] text-[#A1A1AA]">
            <Filter className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {/* Main Contracts Table */}
      <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3F3F46] bg-[#2D2D30] text-[11px] text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-3 py-3 font-semibold">Equipamento Locado</th>
                <th className="px-3 py-3 font-semibold">Nº Contrato</th>
                <th className="px-3 py-3 font-semibold">Início do Contrato</th>
                <th className="px-3 py-3 font-semibold">Vencimento</th>
                <th className="px-3 py-3 font-semibold">Próx. Fatura</th>
                <th className="px-3 py-3 font-semibold">Valor Mensal</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {locacoes.map((loc) => {
                const badge = getLocacaoBadge(loc.status);
                return (
                  <tr key={loc.id} className="hover:bg-[#2D2D30]/60 transition">
                    <td className="px-4 py-3 font-semibold text-white">
                      {loc.cliente.razaoSocial}
                    </td>
                    <td className="px-3 py-3 text-[#D4D4D8]">
                      {loc.equipamento.descricao}
                    </td>
                    <td className="px-3 py-3 font-mono text-[#A1A1AA]">
                      {loc.numeroLocacao}
                    </td>
                    <td className="px-3 py-3 text-[#A1A1AA]">
                      {formatDateBR(loc.dataInicio)}
                    </td>
                    <td className="px-3 py-3 text-[#A1A1AA]">
                      {formatDateBR(loc.dataVencimento)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#F87171]">
                      {formatDateBR(loc.proximaFatura)}
                    </td>
                    <td className="px-3 py-3 font-bold text-white">
                      {formatBRL(loc.valorMensal)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded border px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {loc.status !== 'encerrado' && (
                          <button
                            type="button"
                            onClick={() => handleExecutarFatura(loc)}
                            title="Executar fatura atual e agendar próxima em exatos 30 dias"
                            className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            +30d
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewItem(loc)}
                          title="Visualizar"
                          className="rounded p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openModal(loc)}
                          title="Editar"
                          className="rounded p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(loc.id)}
                          title="Excluir"
                          className="rounded p-1.5 text-[#A1A1AA] hover:bg-[#B9141A]/20 hover:text-[#F87171]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {locacoes.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-[#A1A1AA]">
                    Nenhum contrato encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-[#3F3F46] bg-[#212124] px-4 py-2.5 text-[11px] text-[#A1A1AA]">
          <span>Mostrando {locacoes.length} contratos cadastrados</span>
        </div>
      </div>

      {/* Bottom 3 Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-xs font-bold text-white">
            <Clock className="h-4 w-4 text-amber-400" />
            Próximos Vencimentos
          </h3>
          {proximosVencimentos.map((loc) => {
            const d = daysUntil(loc.dataVencimento);
            return (
              <div
                key={loc.id}
                className="flex items-center justify-between text-xs border-t border-[#3F3F46] pt-2"
              >
                <span className="truncate font-medium text-white max-w-[160px]">
                  {loc.cliente.razaoSocial}
                </span>
                <span className="text-[#A1A1AA]">{formatDateBR(loc.dataVencimento)}</span>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  {d >= 0 ? `Em ${d} dias` : `Há ${Math.abs(d)} dias`}
                </span>
              </div>
            );
          })}
          {proximosVencimentos.length === 0 && (
            <p className="text-[11px] text-[#A1A1AA]">Nenhum vencimento próximo.</p>
          )}
        </section>

        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-2.5">
          <h3 className="flex items-center gap-2 text-xs font-bold text-white">
            <AlertTriangle className="h-4 w-4 text-[#F87171]" />
            Contratos Vencidos
          </h3>
          {contratosVencidos.map((loc) => {
            const d = Math.abs(daysUntil(loc.dataVencimento));
            return (
              <div
                key={loc.id}
                className="flex items-center justify-between text-xs border-t border-[#3F3F46] pt-2"
              >
                <span className="truncate font-medium text-white max-w-[160px]">
                  {loc.cliente.razaoSocial}
                </span>
                <span className="text-[#A1A1AA]">{formatDateBR(loc.dataVencimento)}</span>
                <span className="rounded bg-[#B9141A] px-2 py-0.5 text-[10px] font-bold text-white">
                  Vencido há {d} dias
                </span>
              </div>
            );
          })}
          {contratosVencidos.length === 0 && (
            <p className="text-[11px] text-[#A1A1AA]">Nenhum contrato vencido.</p>
          )}
        </section>

        <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-3">
          <h3 className="flex items-center gap-2 text-xs font-bold text-white">
            <BarChart3 className="h-4 w-4 text-[#CF171F]" />
            Resumo do Mês
          </h3>
          <div className="grid grid-cols-2 gap-3 border-t border-[#3F3F46] pt-3">
            <div>
              <p className="text-lg font-extrabold text-white">
                {formatBRL(kpis.receitaMensalPrevista)}
              </p>
              <p className="text-[11px] text-[#A1A1AA]">Receita Prevista</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-emerald-400">
                {formatBRL(kpis.receitaMensalPrevista)}
              </p>
              <p className="text-[11px] text-[#A1A1AA]">Receita Realizada</p>
            </div>
          </div>
        </section>
      </div>

      {/* Modal Novo / Editar Contrato */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingId ? 'Editar Contrato de Locação' : 'Novo Contrato de Locação'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Nº Contrato *
                  </label>
                  <input
                    value={numeroLocacao}
                    onChange={(e) => setNumeroLocacao(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="a_vencer">A vencer</option>
                    <option value="vencido">Vencido</option>
                    <option value="encerrado">Encerrado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Cliente *
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                >
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.razaoSocial}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Equipamento *
                </label>
                <select
                  value={equipamentoId}
                  onChange={(e) => setEquipamentoId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                >
                  {equipamentos.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.descricao}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Início *
                  </label>
                  <input
                    type="date"
                    value={dataInicio}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDataInicio(v);
                      if (!editingId && v) {
                        // 30 dias corridos contando a data selecionada (inclusivo)
                        setProximaFatura(addExactDays(v, 29));
                      }
                    }}
                    required
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Vencimento *
                  </label>
                  <input
                    type="date"
                    value={dataVencimento}
                    onChange={(e) => setDataVencimento(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                    Próx. Fatura *
                  </label>
                  <input
                    type="date"
                    value={proximaFatura}
                    onChange={(e) => setProximaFatura(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Valor Mensal (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={valorMensal}
                  onChange={(e) => setValorMensal(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 text-xs font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
                >
                  Salvar Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cadastrar Cliente (dados completos para Faturas/Recibos) */}
      {clientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xl rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#CF171F]" />
                <h3 className="text-sm font-bold text-white">
                  Cadastrar Cliente (Dados Fiscais &amp; Fatura)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setClientModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Razão Social / Nome Completo *
                </label>
                <input
                  required
                  value={clientForm.razaoSocial}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, razaoSocial: e.target.value })
                  }
                  placeholder="Ex: METALÚRGICA EXEMPLO LTDA"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    CNPJ / CPF *
                  </label>
                  <input
                    required
                    value={clientForm.cnpjCpf}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, cnpjCpf: e.target.value })
                    }
                    placeholder="00.000.000/0001-00"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Inscrição Estadual (IE)
                  </label>
                  <input
                    value={clientForm.ie}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, ie: e.target.value })
                    }
                    placeholder="000.000.000.000"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Endereço (Rua, Av., Nº) *
                  </label>
                  <input
                    required
                    value={clientForm.endereco}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, endereco: e.target.value })
                    }
                    placeholder="Ex: Rua das Indústrias, Nº 500"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Bairro
                  </label>
                  <input
                    value={clientForm.bairro}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, bairro: e.target.value })
                    }
                    placeholder="Ex: Distrito Industrial"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="col-span-2">
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Cidade *
                  </label>
                  <input
                    required
                    value={clientForm.cidade}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, cidade: e.target.value })
                    }
                    placeholder="Ex: Valinhos"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    UF *
                  </label>
                  <input
                    required
                    maxLength={2}
                    value={clientForm.uf}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, uf: e.target.value.toUpperCase() })
                    }
                    placeholder="SP"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white uppercase outline-none focus:border-[#B9141A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    CEP
                  </label>
                  <input
                    value={clientForm.cep}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, cep: e.target.value })
                    }
                    placeholder="13277-000"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-center">
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Telefone
                  </label>
                  <input
                    value={clientForm.telefone}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, telefone: e.target.value })
                    }
                    placeholder="(19) 3871-0000"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 text-[#D4D4D8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clientForm.contratoAtivo}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, contratoAtivo: e.target.checked })
                    }
                    className="accent-[#B9141A]"
                  />
                  Possui Contrato de Manutenção Ativo
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setClientModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingClient}
                  className="rounded-lg bg-[#B9141A] px-4 py-2 font-bold text-white hover:bg-[#CF171F] disabled:opacity-50"
                >
                  {savingClient ? 'Salvando...' : 'Salvar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Visualizar Contrato */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">
                Contrato Nº {viewItem.numeroLocacao}
              </h3>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p>
                <span className="text-[#A1A1AA]">Cliente:</span>{' '}
                <strong className="text-white">{viewItem.cliente.razaoSocial}</strong>
              </p>
              <p>
                <span className="text-[#A1A1AA]">Equipamento:</span>{' '}
                <strong className="text-white">{viewItem.equipamento.descricao}</strong>
              </p>
              <p>
                <span className="text-[#A1A1AA]">Início:</span>{' '}
                {formatDateBR(viewItem.dataInicio)} ·{' '}
                <span className="text-[#A1A1AA]">Vencimento:</span>{' '}
                {formatDateBR(viewItem.dataVencimento)}
              </p>
              <p>
                <span className="text-[#A1A1AA]">Próxima Fatura:</span>{' '}
                <strong className="text-[#F87171]">
                  {formatDateBR(viewItem.proximaFatura)}
                </strong>
              </p>
              <p>
                <span className="text-[#A1A1AA]">Valor Mensal:</span>{' '}
                <strong className="text-emerald-400">
                  {formatBRL(viewItem.valorMensal)}
                </strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
