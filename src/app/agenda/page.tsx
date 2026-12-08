'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Clock,
  FileText,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';

interface Tecnico {
  id: string;
  nome: string;
  cargo: string;
}

interface ClienteOption {
  id: string;
  razaoSocial: string;
  cidade?: string;
  contratoAtivo: boolean;
}

interface Atendimento {
  id: string;
  tecnicoId: string | null;
  clienteId: string | null;
  clienteNome: string | null;
  data: string | null;
  hora: string | null;
  tipoServico: string;
  status: string;
  prioritario: boolean;
  observacoes: string | null;
  tecnico: { id: string; nome: string } | null;
  cliente: { id: string; razaoSocial: string } | null;
}

const WEEKDAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function getWeekDays(offset: number) {
  const base = new Date();
  base.setDate(base.getDate() + offset * 7);
  const sunday = new Date(base);
  sunday.setDate(base.getDate() - base.getDay());
  sunday.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const short = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(
      2,
      '0'
    )}`;
    return { name: WEEKDAY_NAMES[i], iso, short, full: d };
  });
}

export default function AgendaPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [aProgramar, setAProgramar] = useState<Atendimento[]>([]);
  const [contratosAtivos, setContratosAtivos] = useState<ClienteOption[]>([]);
  const [agendamentos, setAgendamentos] = useState<Atendimento[]>([]);
  const [emAbertoCount, setEmAbertoCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'semana' | 'solicitacoes'>('semana');

  // Nova solicitação de atendimento (sem data)
  const [solCliente, setSolCliente] = useState('');
  const [solServico, setSolServico] = useState('');
  const [solObs, setSolObs] = useState('');
  const [solPrioritario, setSolPrioritario] = useState(false);
  const [savingSol, setSavingSol] = useState(false);
  const [solFeedback, setSolFeedback] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tecnicoId, setTecnicoId] = useState('');
  const [clienteNome, setClienteNome] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('08:30');
  const [tipoServico, setTipoServico] = useState('Manutenção Preventiva');
  const [status, setStatus] = useState('agendado');
  const [prioritario, setPrioritario] = useState(false);
  const [saving, setSaving] = useState(false);

  const days = getWeekDays(weekOffset);
  const startIso = days[0].iso;
  const endIso = days[6].iso;
  const weekLabel = `Semana ${days[0].short} a ${days[6].short}/${days[6].full.getFullYear()}`;

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/agenda?start=${startIso}&end=${endIso}`);
    if (res.ok) {
      const json = await res.json();
      setTecnicos(json.tecnicos ?? []);
      setAProgramar(json.aProgramar ?? []);
      setContratosAtivos(json.contratosAtivos ?? []);
      setAgendamentos(json.agendamentos ?? []);
      setEmAbertoCount(json.emAbertoCount ?? 0);
    }
  }, [startIso, endIso]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openNewModal = (preset?: {
    tecnicoId?: string;
    data?: string;
    item?: Atendimento;
  }) => {
    if (preset?.item) {
      const it = preset.item;
      setEditingId(it.id);
      setTecnicoId(it.tecnicoId || tecnicos[0]?.id || '');
      setClienteNome(it.clienteNome || it.cliente?.razaoSocial || '');
      setData(it.data || days[1].iso);
      setHora(it.hora || '08:30');
      setTipoServico(it.tipoServico);
      setStatus(it.status === 'a_programar' ? 'agendado' : it.status);
      setPrioritario(it.prioritario);
    } else {
      setEditingId(null);
      setTecnicoId(preset?.tecnicoId || tecnicos[0]?.id || '');
      setClienteNome('');
      setData(preset?.data || days[1].iso);
      setHora('08:30');
      setTipoServico('Manutenção Preventiva');
      setStatus('agendado');
      setPrioritario(false);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingId ? 'PATCH' : 'POST';
      await fetch('/api/agenda', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          tecnicoId: status === 'a_programar' ? null : tecnicoId,
          clienteId: null,
          clienteNome:
            status === 'feriado' || status === 'ferias' ? null : clienteNome.trim() || null,
          data: status === 'a_programar' ? null : data,
          hora,
          tipoServico:
            status === 'feriado'
              ? 'Feriado'
              : status === 'ferias'
              ? 'Férias'
              : tipoServico,
          status,
          prioritario,
        }),
      });
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/agenda?id=${id}`, { method: 'DELETE' });
    setModalOpen(false);
    await loadData();
  };

  const handleCreateSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solCliente.trim() || !solServico.trim()) return;
    setSavingSol(true);
    setSolFeedback(null);
    try {
      const res = await fetch('/api/agenda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tecnicoId: null,
          clienteId: null,
          clienteNome: solCliente.trim(),
          data: null,
          hora: null,
          tipoServico: solServico.trim(),
          status: 'a_programar',
          prioritario: solPrioritario,
          observacoes: solObs.trim() || null,
        }),
      });
      if (res.ok) {
        setSolCliente('');
        setSolServico('');
        setSolObs('');
        setSolPrioritario(false);
        setSolFeedback(
          'Solicitação registrada com sucesso! Ela já está disponível para agendamento.'
        );
        await loadData();
      }
    } finally {
      setSavingSol(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">Agenda Técnica</h1>
            <p className="text-xs text-[#A1A1AA]">
              Controle dos atendimentos da semana
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeTab === 'semana' && (
            <div className="flex items-center gap-1 rounded-lg border border-[#3F3F46] bg-[#27272A] px-2 py-1.5 text-xs">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="rounded p-1 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-semibold text-white">{weekLabel}</span>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="rounded p-1 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => openNewModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F]"
          >
            <Plus className="h-4 w-4" />
            Novo Atendimento
          </button>
        </div>
      </div>

      {/* Sub-tabs: Agenda da Semana | Solicitação de Atendimento */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#3F3F46] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('semana')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'semana'
              ? 'bg-[#B9141A] text-white shadow-md shadow-[#B9141A]/20'
              : 'bg-[#27272A] text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Agenda da Semana
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('solicitacoes')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'solicitacoes'
              ? 'bg-[#B9141A] text-white shadow-md shadow-[#B9141A]/20'
              : 'bg-[#27272A] text-[#A1A1AA] hover:text-white'
          }`}
        >
          <ClipboardPlus className="h-4 w-4" />
          Solicitação de Atendimento
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
              activeTab === 'solicitacoes'
                ? 'bg-white text-[#B9141A]'
                : 'bg-[#B9141A] text-white'
            }`}
          >
            {aProgramar.length}
          </span>
        </button>
      </div>

      {activeTab === 'solicitacoes' ? (
        <div className="space-y-5">
          {solFeedback && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {solFeedback}
              </span>
              <button
                type="button"
                onClick={() => setSolFeedback(null)}
                className="text-emerald-200 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Formulário rápido de Solicitação de Atendimento */}
          <form
            onSubmit={handleCreateSolicitacao}
            className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-4"
          >
            <div className="border-b border-[#3F3F46] pb-2.5">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardPlus className="h-4 w-4 text-[#CF171F]" />
                Lançar Nova Solicitação de Atendimento
              </h2>
              <p className="text-[11px] text-[#A1A1AA]">
                Registre os chamados que chegarem para agendar posteriormente na Agenda da Semana.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Cliente *
                </label>
                <input
                  type="text"
                  required
                  value={solCliente}
                  onChange={(e) => setSolCliente(e.target.value)}
                  placeholder="Digite o nome do cliente..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="md:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Serviço / Problema Relatado *
                </label>
                <input
                  type="text"
                  required
                  value={solServico}
                  onChange={(e) => setSolServico(e.target.value)}
                  placeholder="Ex: Vazamento de óleo, Manutenção Preventiva..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="md:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Observações / Contato
                </label>
                <input
                  type="text"
                  value={solObs}
                  onChange={(e) => setSolObs(e.target.value)}
                  placeholder="Ex: Falar com João · (19) 99999-0000"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#D4D4D8]">
                <input
                  type="checkbox"
                  checked={solPrioritario}
                  onChange={(e) => setSolPrioritario(e.target.checked)}
                  className="accent-[#B9141A]"
                />
                Marcar atendimento como <span className="font-bold text-[#F87171]">Prioritário</span>
              </label>

              <button
                type="submit"
                disabled={savingSol}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {savingSol ? 'Registrando...' : 'Registrar Solicitação'}
              </button>
            </div>
          </form>

          {/* Lista de Solicitações Pendentes de Agendamento */}
          <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
              <h3 className="text-xs font-bold text-white">
                Solicitações Aguardando Agendamento ({aProgramar.length})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Cliente</th>
                    <th className="px-3 py-2.5 font-semibold">Serviço / Problema</th>
                    <th className="px-3 py-2.5 font-semibold">Observações / Contato</th>
                    <th className="px-3 py-2.5 font-semibold">Prioridade</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3F3F46]">
                  {aProgramar.map((item) => (
                    <tr key={item.id} className="hover:bg-[#2D2D30]/60 transition">
                      <td className="px-4 py-3 font-semibold text-white">
                        {item.clienteNome || item.cliente?.razaoSocial || '-'}
                      </td>
                      <td className="px-3 py-3 text-[#D4D4D8]">{item.tipoServico}</td>
                      <td className="px-3 py-3 text-[#A1A1AA]">
                        {item.observacoes || '-'}
                      </td>
                      <td className="px-3 py-3">
                        {item.prioritario ? (
                          <span className="rounded border border-[#B9141A]/40 bg-[#B9141A]/20 px-2 py-0.5 text-[10px] font-bold text-[#F87171]">
                            Prioritário
                          </span>
                        ) : (
                          <span className="rounded border border-zinc-500/30 bg-zinc-500/15 px-2 py-0.5 text-[10px] font-semibold text-[#A1A1AA]">
                            Normal
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openNewModal({ item })}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#B9141A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#CF171F]"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                            Agendar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Excluir solicitação"
                            className="rounded p-1.5 text-[#A1A1AA] hover:bg-[#B9141A]/20 hover:text-[#F87171]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {aProgramar.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-[#A1A1AA]">
                        Nenhuma solicitação pendente de agendamento no momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* Main Content: Left Queues + Matrix Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left Sidebar Queues */}
        <div className="space-y-4 xl:col-span-3">
          {/* A Programar */}
          <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#CF171F]" />
                <div>
                  <h2 className="text-xs font-bold text-white">A Programar</h2>
                  <p className="text-[10px] text-[#A1A1AA]">
                    Atendimentos sem data definida
                  </p>
                </div>
              </div>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B9141A] px-1.5 text-[10px] font-bold text-white">
                {aProgramar.length}
              </span>
            </div>

            <div className="divide-y divide-[#3F3F46]">
              {aProgramar.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openNewModal({ item })}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#2D2D30] transition"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {item.clienteNome || item.cliente?.razaoSocial || item.tipoServico}
                    </p>
                    <p className="truncate text-[10px] text-[#A1A1AA]">
                      {item.tipoServico}
                    </p>
                  </div>
                  {item.prioritario && (
                    <span className="shrink-0 rounded bg-[#B9141A]/20 border border-[#B9141A]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#F87171]">
                      Prioritário
                    </span>
                  )}
                </button>
              ))}
              {aProgramar.length === 0 && (
                <p className="px-3.5 py-6 text-center text-[11px] text-[#A1A1AA]">
                  Nenhum chamado na fila.
                </p>
              )}
            </div>
          </section>

          {/* Contratos de Manutenção */}
          <section className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                <div>
                  <h2 className="text-xs font-bold text-white">
                    Contratos de Manutenção
                  </h2>
                  <p className="text-[10px] text-[#A1A1AA]">
                    Clientes com contrato ativo
                  </p>
                </div>
              </div>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white">
                {contratosAtivos.length}
              </span>
            </div>

            <div className="divide-y divide-[#3F3F46] max-h-60 overflow-y-auto">
              {contratosAtivos.map((cli) => (
                <div key={cli.id} className="flex items-center gap-2.5 px-3.5 py-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate text-xs text-[#E4E4E7]">
                    {cli.razaoSocial}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Central Matrix: Técnicos × Dias da Semana */}
        <div className="xl:col-span-9 rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#3F3F46] bg-[#2D2D30]">
                <th className="w-36 border-r border-[#3F3F46] px-3 py-3 text-xs font-bold text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Dia / Técnico
                  </span>
                </th>
                {days.map((d) => (
                  <th
                    key={d.iso}
                    className="border-r border-[#3F3F46] px-2 py-2.5 text-center last:border-r-0"
                  >
                    <p className="text-xs font-bold text-white">{d.name}</p>
                    <p className="text-[11px] font-medium text-[#A1A1AA]">{d.short}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {tecnicos.map((tec) => (
                <tr key={tec.id} className="hover:bg-white/[0.02]">
                  <td className="border-r border-[#3F3F46] bg-[#212124] px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3F3F46] text-[#D4D4D8]">
                        <User className="h-3.5 w-3.5" />
                      </div>
                      <span className="truncate text-xs font-bold text-white">
                        {tec.nome}
                      </span>
                    </div>
                  </td>

                  {days.map((d) => {
                    const cellItems = agendamentos.filter(
                      (a) => a.tecnicoId === tec.id && a.data === d.iso
                    );
                    return (
                      <td
                        key={d.iso}
                        onClick={() => openNewModal({ tecnicoId: tec.id, data: d.iso })}
                        className="cursor-pointer border-r border-[#3F3F46] p-1.5 align-top transition hover:bg-white/5 last:border-r-0"
                      >
                        <div className="flex min-h-[54px] flex-col justify-center gap-1">
                          {cellItems.map((it) => {
                            if (it.status === 'feriado') {
                              return (
                                <button
                                  key={it.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openNewModal({ item: it });
                                  }}
                                  className="rounded border border-[#3F3F46] bg-[#18181B]/70 px-1.5 py-1 text-center text-[10px] font-semibold text-[#A1A1AA] hover:border-white/30"
                                >
                                  Feriado
                                </button>
                              );
                            }
                            if (it.status === 'ferias') {
                              return (
                                <button
                                  key={it.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openNewModal({ item: it });
                                  }}
                                  className="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-1 text-center text-[10px] font-bold text-amber-300"
                                >
                                  Férias
                                </button>
                              );
                            }
                            return (
                              <button
                                key={it.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openNewModal({ item: it });
                                }}
                                className={`rounded border px-1.5 py-1 text-left transition ${
                                  it.prioritario
                                    ? 'border-[#B9141A]/50 bg-[#B9141A]/20 text-white'
                                    : it.status === 'concluido'
                                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                    : 'border-[#3F3F46] bg-[#323236] text-white hover:border-[#B9141A]'
                                }`}
                              >
                                <p className="truncate text-[10px] font-bold">
                                  {it.clienteNome || it.cliente?.razaoSocial || it.tipoServico}
                                </p>
                                <p className="truncate text-[9px] text-[#A1A1AA]">
                                  {it.hora ? `${it.hora} · ` : ''}
                                  {it.tipoServico}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{aProgramar.length}</p>
            <p className="text-xs text-[#A1A1AA]">A Programar</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F]">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">
              {
                agendamentos.filter(
                  (a) => a.status !== 'feriado' && a.status !== 'ferias'
                ).length
              }
            </p>
            <p className="text-xs text-[#A1A1AA]">Compromissos da Semana</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">
              {contratosAtivos.length}
            </p>
            <p className="text-xs text-[#A1A1AA]">Contratos Ativos</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-white">{emAbertoCount}</p>
            <p className="text-xs text-[#A1A1AA]">Atendimentos em Aberto</p>
          </div>
        </div>
      </div>
        </>
      )}

      {/* Modal Criar / Editar Atendimento */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingId ? 'Editar Atendimento' : 'Novo Atendimento Técnico'}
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
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Status / Tipo
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                >
                  <option value="agendado">Agendado</option>
                  <option value="a_programar">Fila A Programar (sem data)</option>
                  <option value="concluido">Concluído</option>
                  <option value="feriado">Feriado</option>
                  <option value="ferias">Férias</option>
                </select>
              </div>

              {status !== 'a_programar' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                      Técnico
                    </label>
                    <select
                      value={tecnicoId}
                      onChange={(e) => setTecnicoId(e.target.value)}
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                    >
                      {tecnicos.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                      Data
                    </label>
                    <input
                      type="date"
                      value={data}
                      onChange={(e) => setData(e.target.value)}
                      required
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {status !== 'feriado' && status !== 'ferias' && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                        Cliente
                      </label>
                      <input
                        type="text"
                        value={clienteNome}
                        onChange={(e) => setClienteNome(e.target.value)}
                        placeholder="Digite o nome do cliente..."
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                        Hora
                      </label>
                      <input
                        type="time"
                        value={hora}
                        onChange={(e) => setHora(e.target.value)}
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                      Tipo de Serviço
                    </label>
                    <input
                      value={tipoServico}
                      onChange={(e) => setTipoServico(e.target.value)}
                      required
                      placeholder="Ex: Manutenção Preventiva"
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#D4D4D8]">
                    <input
                      type="checkbox"
                      checked={prioritario}
                      onChange={(e) => setPrioritario(e.target.checked)}
                      className="accent-[#B9141A]"
                    />
                    Marcar como Prioritário
                  </label>
                </>
              )}

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#3F3F46]">
                {editingId ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(editingId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#B9141A]/40 px-3 py-2 text-xs font-bold text-[#F87171] hover:bg-[#B9141A]/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Excluir
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-[#3F3F46] px-3.5 py-2 text-xs font-semibold text-[#D4D4D8] hover:bg-white/5"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF171F] disabled:opacity-50"
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
