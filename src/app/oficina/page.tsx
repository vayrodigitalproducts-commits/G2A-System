'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cog,
  Droplets,
  FlaskConical,
  Hammer,
  PackageCheck,
  Plus,
  Save,
  Search,
  ThumbsUp,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';

interface MaquinaOficina {
  id: string;
  modelo: string;
  numeroSerie: string;
  clienteNome: string;
  status: string;
  faltandoPeca: boolean;
  pecasFaltando: string | null;
  pecasAprovadas: string | null;
  observacoes: string | null;
  createdAt: string;
}

const STATUS_PALETTE = [
  {
    key: 'aguardando_aprovacao',
    label: 'Aguardando aprovação',
    colorHex: '#F59E0B',
    badgeCls: 'border-amber-500/40 bg-amber-500/20 text-amber-300',
    iconBgCls: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    dotCls: 'bg-amber-400',
    icon: Clock,
  },
  {
    key: 'aprovado',
    label: 'Aprovado',
    colorHex: '#0EA5E9',
    badgeCls: 'border-sky-500/40 bg-sky-500/20 text-sky-300',
    iconBgCls: 'bg-sky-500/20 text-sky-400 border-sky-500/40',
    dotCls: 'bg-sky-400',
    icon: ThumbsUp,
  },
  {
    key: 'em_desmontagem',
    label: 'Em desmontagem',
    colorHex: '#F97316',
    badgeCls: 'border-orange-500/40 bg-orange-500/20 text-orange-300',
    iconBgCls: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
    dotCls: 'bg-orange-400',
    icon: Hammer,
  },
  {
    key: 'hidrolimpeza',
    label: 'HidroLimpeza',
    colorHex: '#14B8A6',
    badgeCls: 'border-teal-500/40 bg-teal-500/20 text-teal-300',
    iconBgCls: 'bg-teal-500/20 text-teal-400 border-teal-500/40',
    dotCls: 'bg-teal-400',
    icon: Droplets,
  },
  {
    key: 'montagem',
    label: 'Montagem',
    colorHex: '#A855F7',
    badgeCls: 'border-purple-500/40 bg-purple-500/20 text-purple-300',
    iconBgCls: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
    dotCls: 'bg-purple-400',
    icon: Wrench,
  },
  {
    key: 'testes',
    label: 'Testes',
    colorHex: '#3B82F6',
    badgeCls: 'border-blue-500/40 bg-blue-500/20 text-blue-300',
    iconBgCls: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    dotCls: 'bg-blue-400',
    icon: FlaskConical,
  },
  {
    key: 'liberado',
    label: 'Liberado para sair',
    colorHex: '#10B981',
    badgeCls: 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300',
    iconBgCls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    dotCls: 'bg-emerald-400',
    icon: PackageCheck,
  },
] as const;

function getStatusConfig(statusKey: string) {
  return (
    STATUS_PALETTE.find((s) => s.key === statusKey) ?? STATUS_PALETTE[0]
  );
}

export default function EquipamentosOficinaPage() {
  const [maquinas, setMaquinas] = useState<MaquinaOficina[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal Nova Máquina
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newModelo, setNewModelo] = useState('');
  const [newSerie, setNewSerie] = useState('');
  const [newCliente, setNewCliente] = useState('');
  const [newStatus, setNewStatus] = useState('aguardando_aprovacao');
  const [newPecasAprovadas, setNewPecasAprovadas] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  // Modal Abrir / Gerenciar Máquina
  const [selected, setSelected] = useState<MaquinaOficina | null>(null);
  const [editModelo, setEditModelo] = useState('');
  const [editSerie, setEditSerie] = useState('');
  const [editCliente, setEditCliente] = useState('');
  const [editStatus, setEditStatus] = useState('aguardando_aprovacao');
  const [editFaltandoPeca, setEditFaltandoPeca] = useState(false);
  const [editPecasFaltando, setEditPecasFaltando] = useState('');
  const [editPecasAprovadas, setEditPecasAprovadas] = useState('');
  const [editObs, setEditObs] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (statusFilter !== 'all') params.set('status', statusFilter);

    const res = await fetch(`/api/oficina?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setMaquinas(json.maquinas ?? []);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNew(true);
    try {
      const res = await fetch('/api/oficina', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelo: newModelo,
          numeroSerie: newSerie,
          clienteNome: newCliente,
          status: newStatus,
          pecasAprovadas: newPecasAprovadas,
        }),
      });
      if (res.ok) {
        setNewModalOpen(false);
        setNewModelo('');
        setNewSerie('');
        setNewCliente('');
        setNewStatus('aguardando_aprovacao');
        setNewPecasAprovadas('');
        setFeedback('Equipamento cadastrado na oficina!');
        await loadData();
      }
    } finally {
      setSavingNew(false);
    }
  };

  const openManageModal = (m: MaquinaOficina) => {
    setSelected(m);
    setEditModelo(m.modelo);
    setEditSerie(m.numeroSerie);
    setEditCliente(m.clienteNome);
    setEditStatus(m.status);
    setEditFaltandoPeca(m.faltandoPeca);
    setEditPecasFaltando(m.pecasFaltando || '');
    setEditPecasAprovadas(m.pecasAprovadas || '');
    setEditObs(m.observacoes || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSavingEdit(true);
    try {
      const res = await fetch('/api/oficina', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selected.id,
          modelo: editModelo,
          numeroSerie: editSerie,
          clienteNome: editCliente,
          status: editStatus,
          faltandoPeca: editStatus === 'montagem' ? editFaltandoPeca : false,
          pecasFaltando:
            editStatus === 'montagem' && editFaltandoPeca ? editPecasFaltando : null,
          pecasAprovadas: editPecasAprovadas,
          observacoes: editObs,
        }),
      });
      if (res.ok) {
        setSelected(null);
        setFeedback('Status e informações da máquina atualizados!');
        await loadData();
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/oficina?id=${id}`, { method: 'DELETE' });
    if (selected?.id === id) setSelected(null);
    await loadData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Cog className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">
              Equipamentos em Oficina
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Acompanhamento de máquinas em manutenção, etapas e peças aprovadas
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F]"
        >
          <Plus className="h-4 w-4" />
          Nova Máquina na Oficina
        </button>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-200 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Color Palette Legend / Quick Status Filter */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#3F3F46] bg-[#27272A] p-3">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${
            statusFilter === 'all'
              ? 'border-[#B9141A] bg-[#B9141A] text-white'
              : 'border-[#3F3F46] bg-[#18181B] text-[#A1A1AA] hover:text-white'
          }`}
        >
          Todos ({maquinas.length})
        </button>
        {STATUS_PALETTE.map((st) => {
          const Icon = st.icon;
          const active = statusFilter === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setStatusFilter(active ? 'all' : st.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                active
                  ? st.badgeCls
                  : 'border-[#3F3F46] bg-[#18181B] text-[#D4D4D8] hover:border-white/30'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: st.colorHex }}
              />
              <Icon className="h-3.5 w-3.5" style={{ color: st.colorHex }} />
              {st.label}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por modelo, nº de série ou cliente..."
          className="w-full rounded-lg border border-[#3F3F46] bg-[#27272A] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-[#B9141A]"
        />
      </div>

      {/* Machines Table */}
      <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3F3F46] bg-[#2D2D30] text-[11px] text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-3 font-semibold">Status / Etapa</th>
                <th className="px-3 py-3 font-semibold">Modelo</th>
                <th className="px-3 py-3 font-semibold">Nº de Série</th>
                <th className="px-3 py-3 font-semibold">Cliente</th>
                <th className="px-3 py-3 font-semibold">Alerta / Peças</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {maquinas.map((m) => {
                const st = getStatusConfig(m.status);
                const StIcon = st.icon;
                return (
                  <tr
                    key={m.id}
                    onClick={() => openManageModal(m)}
                    className="cursor-pointer hover:bg-[#2D2D30]/70 transition"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          title={st.label}
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${st.iconBgCls}`}
                        >
                          <StIcon className="h-4 w-4" />
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-bold ${st.badgeCls}`}
                        >
                          {st.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-bold text-white">{m.modelo}</td>
                    <td className="px-3 py-3 font-mono text-[#D4D4D8]">
                      {m.numeroSerie}
                    </td>
                    <td className="px-3 py-3 font-medium text-white">
                      {m.clienteNome}
                    </td>
                    <td className="px-3 py-3">
                      {m.status === 'montagem' && m.faltandoPeca ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 animate-pulse shrink-0" />
                          <span className="truncate max-w-[180px]">
                            Faltando peça{m.pecasFaltando ? `: ${m.pecasFaltando}` : ''}
                          </span>
                        </div>
                      ) : m.pecasAprovadas ? (
                        <span className="text-[11px] text-[#A1A1AA] truncate block max-w-[200px]">
                          Peças aprovadas cadastradas
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#71717A]">-</span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openManageModal(m)}
                          className="rounded-lg bg-[#B9141A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#CF171F]"
                        >
                          Abrir
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          title="Excluir máquina"
                          className="rounded p-1.5 text-[#A1A1AA] hover:bg-[#B9141A]/20 hover:text-[#F87171]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {maquinas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#A1A1AA]">
                    Nenhuma máquina cadastrada na oficina ainda. Clique em &ldquo;Nova
                    Máquina na Oficina&rdquo; para adicionar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nova Máquina na Oficina */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Cog className="h-4 w-4 text-[#CF171F]" />
                Cadastrar Máquina na Oficina
              </h3>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Modelo *
                  </label>
                  <input
                    required
                    value={newModelo}
                    onChange={(e) => setNewModelo(e.target.value)}
                    placeholder="Ex: Atlas Copco GA15+FF"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Número de Série *
                  </label>
                  <input
                    required
                    value={newSerie}
                    onChange={(e) => setNewSerie(e.target.value)}
                    placeholder="Ex: API-491820"
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Cliente (digite manualmente) *
                </label>
                <input
                  type="text"
                  required
                  value={newCliente}
                  onChange={(e) => setNewCliente(e.target.value)}
                  placeholder="Digite o nome do cliente..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Status Inicial
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                >
                  {STATUS_PALETTE.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Peças Aprovadas (opcional)
                </label>
                <textarea
                  rows={2}
                  value={newPecasAprovadas}
                  onChange={(e) => setNewPecasAprovadas(e.target.value)}
                  placeholder="Liste as peças aprovadas pelo cliente..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="rounded-lg bg-[#B9141A] px-4 py-2 font-bold text-white hover:bg-[#CF171F] disabled:opacity-50"
                >
                  {savingNew ? 'Salvando...' : 'Cadastrar Máquina'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Abrir / Gerenciar Máquina */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {selected.modelo} · Série: {selected.numeroSerie}
                </h3>
                <p className="text-[11px] text-[#A1A1AA]">
                  Cliente: {selected.clienteNome}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Modelo *
                  </label>
                  <input
                    required
                    value={editModelo}
                    onChange={(e) => setEditModelo(e.target.value)}
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Nº de Série *
                  </label>
                  <input
                    required
                    value={editSerie}
                    onChange={(e) => setEditSerie(e.target.value)}
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#D4D4D8]">
                    Cliente *
                  </label>
                  <input
                    required
                    value={editCliente}
                    onChange={(e) => setEditCliente(e.target.value)}
                    className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Status Palette Selector */}
              <div>
                <label className="mb-2 block font-semibold text-[#D4D4D8]">
                  Status na Oficina (clique para alterar)
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STATUS_PALETTE.map((st) => {
                    const Icon = st.icon;
                    const active = editStatus === st.key;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => {
                          setEditStatus(st.key);
                          if (st.key !== 'montagem') {
                            setEditFaltandoPeca(false);
                          }
                        }}
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-left text-[11px] font-bold transition ${
                          active
                            ? st.badgeCls
                            : 'border-[#3F3F46] bg-[#18181B] text-[#A1A1AA] hover:border-white/30 hover:text-white'
                        }`}
                      >
                        <Icon
                          className="h-4 w-4 shrink-0"
                          style={{ color: st.colorHex }}
                        />
                        <span className="leading-tight">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Montagem: Botão Faltando Peças para Montar */}
              {editStatus === 'montagem' && (
                <div className="rounded-xl border border-purple-500/30 bg-[#18181B] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">
                        Controle de Peças na Montagem
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        Caso falte alguma peça para montar, sinalize abaixo para exibir o
                        alerta na lista.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditFaltandoPeca((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                        editFaltandoPeca
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-[#3F3F46] bg-[#27272A] text-white hover:border-amber-500/60'
                      }`}
                    >
                      <AlertTriangle className="h-4 w-4 text-amber-400" />
                      {editFaltandoPeca
                        ? 'Faltando Peça (Ativo)'
                        : 'Faltando Peças para Montar'}
                    </button>
                  </div>

                  {editFaltandoPeca && (
                    <div>
                      <label className="mb-1 block font-semibold text-amber-300">
                        Qual(is) peça(s) está(ão) faltando? *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={editPecasFaltando}
                        onChange={(e) => setEditPecasFaltando(e.target.value)}
                        placeholder="Escreva aqui qual peça está faltando para concluir a montagem..."
                        className="w-full rounded-lg border border-amber-500/50 bg-[#27272A] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Peças Aprovadas */}
              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Peças Aprovadas
                </label>
                <textarea
                  rows={3}
                  value={editPecasAprovadas}
                  onChange={(e) => setEditPecasAprovadas(e.target.value)}
                  placeholder="Insira as peças que foram aprovadas para este equipamento..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              {/* Observações */}
              <div>
                <label className="mb-1 block font-semibold text-[#D4D4D8]">
                  Observações da Oficina
                </label>
                <textarea
                  rows={2}
                  value={editObs}
                  onChange={(e) => setEditObs(e.target.value)}
                  placeholder="Anotações técnicas adicionais..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 font-bold text-white hover:bg-[#CF171F] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingEdit ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
