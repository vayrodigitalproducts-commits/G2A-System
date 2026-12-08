'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  History,
  Lock,
  Plus,
  Printer,
  Save,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { formatDateBR, todayISO } from '@/lib/format';

interface ClienteItem {
  id: string;
  razaoSocial: string;
}

interface EquipamentoItem {
  id: string;
  descricao: string;
  marca: string;
  numeroSerie: string;
  tensao: string | null;
  horimetro: string | null;
}

interface OrcamentoItemInput {
  descricaoPeca: string;
  quantidade: number;
  estadoItem: string;
}

interface OrcamentoRow {
  id: string;
  clienteId: string | null;
  clienteNome: string | null;
  realizadoPor: string | null;
  dataOrcamento: string;
  equipamento: string;
  marca: string | null;
  numeroSerie: string | null;
  tensao: string | null;
  horimetro: string | null;
  observacoes: string | null;
  status: string;
  excluido?: boolean;
  motivoExclusao?: string | null;
  excluidoEm?: string | null;
  excluidoPor?: string | null;
  cliente: ClienteItem | null;
  itens: Array<{
    id: string;
    descricaoPeca: string;
    quantidade: number;
    estadoItem: string;
  }>;
}

const ESTADOS = [
  'Substituir',
  'Danificado',
  'Desgastado',
  'Limpeza',
  'Ajuste',
  'Bom Estado',
];

function createEmptyRows(count = 6): OrcamentoItemInput[] {
  return Array.from({ length: count }, () => ({
    descricaoPeca: '',
    quantidade: 1,
    estadoItem: 'Substituir',
  }));
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'em_analise':
      return 'Em Análise';
    case 'aprovado':
      return 'Aprovado';
    case 'concluido':
      return 'Concluído';
    default:
      return 'Aberto';
  }
}

export default function OrcamentosPage() {
  const [orcamentos, setOrcamentos] = useState<OrcamentoRow[]>([]);
  const [orcamentosExcluidos, setOrcamentosExcluidos] = useState<OrcamentoRow[]>([]);
  const [equipamentos, setEquipamentos] = useState<EquipamentoItem[]>([]);

  // Modal de justificativa para exclusão
  const [deleteTarget, setDeleteTarget] = useState<OrcamentoRow | null>(null);
  const [deleteMotivo, setDeleteMotivo] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clienteNome, setClienteNome] = useState('');
  const [realizadoPor, setRealizadoPor] = useState('');
  const [dataOrcamento, setDataOrcamento] = useState(todayISO());
  const [equipamento, setEquipamento] = useState('');
  const [marca, setMarca] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [tensao, setTensao] = useState('');
  const [horimetro, setHorimetro] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [status, setStatus] = useState('aberto');
  const [itens, setItens] = useState<OrcamentoItemInput[]>(createEmptyRows(6));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isLocked = Boolean(editingId);

  const loadData = useCallback(async () => {
    const res = await fetch('/api/orcamentos');
    if (res.ok) {
      const json = await res.json();
      setOrcamentos(json.orcamentos ?? []);
      setOrcamentosExcluidos(json.orcamentosExcluidos ?? []);
      setEquipamentos(json.equipamentos ?? []);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectEquip = (desc: string) => {
    if (isLocked) return;
    setEquipamento(desc);
    const found = equipamentos.find((e) => e.descricao === desc);
    if (found) {
      setMarca(found.marca || '');
      setNumeroSerie(found.numeroSerie || '');
      setTensao(found.tensao || '');
      setHorimetro(found.horimetro || '');
    }
  };

  const addRow = () => {
    if (isLocked) return;
    setItens((prev) => [
      ...prev,
      { descricaoPeca: '', quantidade: 1, estadoItem: 'Substituir' },
    ]);
  };

  const updateRow = (
    idx: number,
    field: keyof OrcamentoItemInput,
    value: string | number
  ) => {
    if (isLocked) return;
    setItens((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeRow = (idx: number) => {
    if (isLocked) return;
    setItens((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );
  };

  const handleClear = () => {
    setEditingId(null);
    setClienteNome('');
    setRealizadoPor('');
    setEquipamento('');
    setMarca('');
    setNumeroSerie('');
    setTensao('');
    setHorimetro('');
    setObservacoes('');
    setStatus('aberto');
    setDataOrcamento(todayISO());
    setItens(createEmptyRows(6));
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/orcamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteNome,
          realizadoPor,
          dataOrcamento,
          equipamento,
          marca,
          numeroSerie,
          tensao,
          horimetro,
          observacoes,
          status,
          itens,
        }),
      });
      if (res.ok) {
        handleClear();
        setFeedback(
          'Orçamento finalizado e salvo! Os campos foram zerados para o próximo orçamento.'
        );
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const loadOrcamento = (orc: OrcamentoRow) => {
    setEditingId(orc.id);
    setClienteNome(orc.clienteNome || orc.cliente?.razaoSocial || '');
    setRealizadoPor(orc.realizadoPor || '');
    setDataOrcamento(orc.dataOrcamento);
    setEquipamento(orc.equipamento);
    setMarca(orc.marca || '');
    setNumeroSerie(orc.numeroSerie || '');
    setTensao(orc.tensao || '');
    setHorimetro(orc.horimetro || '');
    setObservacoes(orc.observacoes || '');
    setStatus(orc.status);
    setItens(
      orc.itens.length > 0
        ? orc.itens.map((i) => ({
            descricaoPeca: i.descricaoPeca,
            quantidade: i.quantidade,
            estadoItem: i.estadoItem,
          }))
        : createEmptyRows(4)
    );
    setFeedback(null);
  };

  const confirmDeleteOrcamento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget || !deleteMotivo.trim()) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/orcamentos?id=${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo: deleteMotivo.trim() }),
      });
      if (res.ok) {
        if (editingId === deleteTarget.id) handleClear();
        setDeleteTarget(null);
        setDeleteMotivo('');
        setFeedback('Orçamento excluído e registrado no histórico de exclusões.');
        await loadData();
      }
    } finally {
      setDeleting(false);
    }
  };

  const filledItens = itens.filter((i) => i.descricaoPeca.trim());

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">Orçamento de Oficina</h1>
            <p className="text-xs text-[#A1A1AA]">
              Avaliação técnica e peças a serem substituídas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-[#3F3F46] bg-[#27272A] px-3.5 py-2 text-xs font-semibold text-[#D4D4D8] hover:bg-white/5"
          >
            Novo / Limpar
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#27272A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/5"
          >
            <Printer className="h-4 w-4" /> Imprimir
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
          >
            <Download className="h-4 w-4" /> Exportar PDF
          </button>
        </div>
      </div>

      {feedback && (
        <div className="no-print flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
        </div>
      )}

      {isLocked && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-300">
          <span className="flex items-center gap-2 font-semibold">
            <Lock className="h-4 w-4 shrink-0" />
            Orçamento finalizado — não é mais possível alterar. Você pode imprimir,
            exportar em PDF ou clicar em &ldquo;Novo / Limpar&rdquo;.
          </span>
        </div>
      )}

      {/* Main Technical Form (hidden on print) */}
      <form onSubmit={handleSave} className="no-print space-y-4">
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Cliente *
              </label>
              <input
                type="text"
                value={clienteNome}
                onChange={(e) => setClienteNome(e.target.value)}
                disabled={isLocked}
                required
                placeholder="Digite o nome do cliente..."
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A] disabled:opacity-65 disabled:cursor-not-allowed"
              />
            </div>

            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Orçamento realizado por: *
              </label>
              <input
                type="text"
                value={realizadoPor}
                onChange={(e) => setRealizadoPor(e.target.value)}
                disabled={isLocked}
                required
                placeholder="Digite o nome do responsável..."
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A] disabled:opacity-65 disabled:cursor-not-allowed"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Data do Orçamento *
              </label>
              <input
                type="date"
                value={dataOrcamento}
                onChange={(e) => setDataOrcamento(e.target.value)}
                disabled={isLocked}
                required
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={isLocked}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
              >
                <option value="aberto">Aberto</option>
                <option value="em_analise">Em Análise</option>
                <option value="aprovado">Aprovado</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Equipamento *
              </label>
              <input
                list="equipamentos-list"
                value={equipamento}
                onChange={(e) => handleSelectEquip(e.target.value)}
                disabled={isLocked}
                required
                placeholder="Selecione ou digite o equipamento..."
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
              />
              <datalist id="equipamentos-list">
                {equipamentos.map((eq) => (
                  <option key={eq.id} value={eq.descricao} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Marca
              </label>
              <input
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                disabled={isLocked}
                placeholder="Ex: Atlas Copco"
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Nº de Série
              </label>
              <input
                value={numeroSerie}
                onChange={(e) => setNumeroSerie(e.target.value)}
                disabled={isLocked}
                placeholder="Digite o nº de série..."
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Tensão
                </label>
                <input
                  value={tensao}
                  onChange={(e) => setTensao(e.target.value)}
                  disabled={isLocked}
                  placeholder="220V/380V"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Horímetro
                </label>
                <input
                  value={horimetro}
                  onChange={(e) => setHorimetro(e.target.value)}
                  disabled={isLocked}
                  placeholder="0.000 h"
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Parts Table */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
            <h2 className="text-sm font-bold text-white">
              Peças a serem Substituídas
            </h2>
            {!isLocked && (
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#CF171F]"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar Item
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Descrição do Item</th>
                  <th className="w-24 px-3 py-2.5 font-semibold text-center">QTD</th>
                  <th className="w-48 px-3 py-2.5 font-semibold">Estado do Item</th>
                  <th className="w-20 px-4 py-2.5 font-semibold text-center">
                    Excluir
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {itens.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2">
                      <input
                        value={row.descricaoPeca}
                        onChange={(e) =>
                          updateRow(idx, 'descricaoPeca', e.target.value)
                        }
                        disabled={isLocked}
                        placeholder="Digite a descrição da peça..."
                        className="w-full rounded-md border border-[#3F3F46] bg-[#18181B] px-3 py-1.5 text-xs text-white outline-none focus:border-[#B9141A] disabled:opacity-65 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={1}
                        value={row.quantidade}
                        onChange={(e) =>
                          updateRow(idx, 'quantidade', Number(e.target.value) || 1)
                        }
                        disabled={isLocked}
                        className="w-full rounded-md border border-[#3F3F46] bg-[#18181B] px-2 py-1.5 text-center text-xs text-white outline-none focus:border-[#B9141A] disabled:opacity-65 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={row.estadoItem}
                        onChange={(e) =>
                          updateRow(idx, 'estadoItem', e.target.value)
                        }
                        disabled={isLocked}
                        className="w-full rounded-md border border-[#3F3F46] bg-[#18181B] px-2.5 py-1.5 text-xs text-white disabled:opacity-65 disabled:cursor-not-allowed"
                      >
                        {ESTADOS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        disabled={isLocked}
                        className="rounded p-1.5 text-[#A1A1AA] hover:bg-[#B9141A]/20 hover:text-[#F87171] disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Observações + Save / Print */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-3">
          <label className="block text-xs font-bold text-white">Observações:</label>
          <textarea
            rows={3}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            disabled={isLocked}
            placeholder="Digite observações adicionais sobre o orçamento..."
            className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A] disabled:opacity-65 disabled:cursor-not-allowed"
          />

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#18181B] px-4 py-2.5 text-xs font-bold text-white hover:bg-white/5"
            >
              <Printer className="h-4 w-4" />
              Imprimir
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#18181B] px-4 py-2.5 text-xs font-bold text-white hover:bg-white/5"
            >
              <Download className="h-4 w-4" />
              Exportar PDF
            </button>
            {!isLocked ? (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B9141A] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Salvando...' : 'Salvar Orçamento'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300">
                <Lock className="h-3.5 w-3.5" />
                Finalizado e Bloqueado
              </span>
            )}
          </div>
        </div>
      </form>

      {/* Official White A4 Print / PDF Sheet */}
      <div className="hidden print:block print-only-sheet bg-white text-zinc-900 p-6 text-xs leading-relaxed">
        <div className="flex items-start justify-between border-b-2 border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/g2a-logo.png"
              alt="G2A Compressores"
              className="h-12 w-auto object-contain"
            />
            <div>
              <p className="text-[11px] font-black uppercase tracking-wide text-zinc-900">
                F.H. COMPRESSORES LTDA. / G2A MÁQUINAS &amp; COMPRESSORES
              </p>
              <p className="text-[10px] text-zinc-600">
                Rua Domingos Capellato, 138 · Vila Pagano · Valinhos/SP · CEP 13277-280
              </p>
              <p className="text-[10px] text-zinc-600">
                CNPJ: 21.917.492/0001-54 · Fone: (19) 3871-0044 · www.g2acompressores.com
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="rounded bg-[#B9141A] px-2.5 py-1 text-[11px] font-black uppercase text-white">
              ORÇAMENTO DE OFICINA
            </p>
            <p className="mt-1.5 text-[10px] text-zinc-600">
              Data: {formatDateBR(dataOrcamento)}
            </p>
            <p className="text-[10px] font-bold text-zinc-800">
              Status: {getStatusLabel(status)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded border border-zinc-300 p-3 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            DADOS DO CLIENTE E EQUIPAMENTO
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <p>
              <span className="font-bold">Cliente: </span>
              {clienteNome || '---'}
            </p>
            <p>
              <span className="font-bold">Orçamento realizado por: </span>
              {realizadoPor || '---'}
            </p>
            <p>
              <span className="font-bold">Equipamento: </span>
              {equipamento || '---'}
            </p>
            <p>
              <span className="font-bold">Marca: </span>
              {marca || '---'}
            </p>
            <p>
              <span className="font-bold">Nº de Série: </span>
              {numeroSerie || '---'}
            </p>
            <p>
              <span className="font-bold">Tensão / Horímetro: </span>
              {tensao || '-'} · {horimetro || '-'}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            PEÇAS A SEREM SUBSTITUÍDAS / SERVIÇOS
          </p>
          <table className="w-full border-collapse border border-zinc-300 text-[11px]">
            <thead>
              <tr className="bg-zinc-100">
                <th className="border border-zinc-300 px-2.5 py-1.5 text-left">#</th>
                <th className="border border-zinc-300 px-2.5 py-1.5 text-left">
                  Descrição do Item
                </th>
                <th className="border border-zinc-300 px-2.5 py-1.5 text-center w-16">
                  QTD
                </th>
                <th className="border border-zinc-300 px-2.5 py-1.5 text-left w-36">
                  Estado do Item
                </th>
              </tr>
            </thead>
            <tbody>
              {filledItens.length > 0 ? (
                filledItens.map((item, idx) => (
                  <tr key={idx}>
                    <td className="border border-zinc-300 px-2.5 py-1.5">{idx + 1}</td>
                    <td className="border border-zinc-300 px-2.5 py-1.5 font-medium">
                      {item.descricaoPeca}
                    </td>
                    <td className="border border-zinc-300 px-2.5 py-1.5 text-center">
                      {item.quantidade}
                    </td>
                    <td className="border border-zinc-300 px-2.5 py-1.5">
                      {item.estadoItem}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="border border-zinc-300 px-2.5 py-3 text-center text-zinc-500"
                  >
                    Nenhuma peça informada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded border border-zinc-300 p-3">
          <p className="text-[10px] font-bold uppercase text-zinc-500">Observações</p>
          <p className="mt-1 whitespace-pre-line text-zinc-800">
            {observacoes || 'Sem observações adicionais.'}
          </p>
        </div>

        <div className="mt-10 flex items-end justify-between border-t border-zinc-300 pt-4 text-[10px] text-zinc-600">
          <span>Valinhos, {formatDateBR(dataOrcamento)}</span>
          <div className="w-60 border-t border-zinc-700 pt-1 text-center font-bold text-zinc-800">
            G2A COMPRESSORES — OFICINA TÉCNICA
          </div>
        </div>
      </div>

      {/* Saved Orçamentos History */}
      <div className="no-print rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
          <h3 className="text-xs font-bold text-white">Orçamentos Salvos</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Data</th>
                <th className="px-3 py-2.5 font-semibold">Cliente</th>
                <th className="px-3 py-2.5 font-semibold">Realizado por</th>
                <th className="px-3 py-2.5 font-semibold">Equipamento</th>
                <th className="px-3 py-2.5 font-semibold">Peças</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {orcamentos.map((orc) => (
                <tr key={orc.id} className="hover:bg-[#2D2D30]/60 transition">
                  <td className="px-4 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(orc.dataOrcamento)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-white">
                    {orc.clienteNome || orc.cliente?.razaoSocial || '-'}
                  </td>
                  <td className="px-3 py-2.5 text-[#D4D4D8]">
                    {orc.realizadoPor || '-'}
                  </td>
                  <td className="px-3 py-2.5 text-[#D4D4D8]">{orc.equipamento}</td>
                  <td className="px-3 py-2.5 text-[#A1A1AA]">
                    {orc.itens.length} {orc.itens.length === 1 ? 'peça' : 'peças'}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                        orc.status === 'em_analise'
                          ? 'border-blue-500/30 bg-blue-500/20 text-blue-300'
                          : orc.status === 'aprovado' || orc.status === 'concluido'
                          ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-300'
                          : 'border-amber-500/30 bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {getStatusLabel(orc.status)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => loadOrcamento(orc)}
                      className="text-xs font-bold text-[#CF171F] hover:underline"
                    >
                      Visualizar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        loadOrcamento(orc);
                        setTimeout(() => window.print(), 150);
                      }}
                      title="Imprimir / Exportar PDF"
                      className="text-[#A1A1AA] hover:text-white"
                    >
                      <Download className="inline h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(orc);
                        setDeleteMotivo('');
                      }}
                      title="Excluir"
                      className="text-[#A1A1AA] hover:text-[#F87171]"
                    >
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Histórico de Exclusões */}
      {orcamentosExcluidos.length > 0 && (
        <div className="no-print rounded-xl border border-[#B9141A]/30 bg-[#27272A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
            <h3 className="flex items-center gap-2 text-xs font-bold text-white">
              <History className="h-4 w-4 text-[#CF171F]" />
              Histórico de Orçamentos Excluídos ({orcamentosExcluidos.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Data Orç.</th>
                  <th className="px-3 py-2.5 font-semibold">Cliente</th>
                  <th className="px-3 py-2.5 font-semibold">Equipamento</th>
                  <th className="px-3 py-2.5 font-semibold">Excluído por / em</th>
                  <th className="px-3 py-2.5 font-semibold">Justificativa</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {orcamentosExcluidos.map((orc) => (
                  <tr key={orc.id} className="hover:bg-[#2D2D30]/60 transition">
                    <td className="px-4 py-2.5 text-[#A1A1AA]">
                      {formatDateBR(orc.dataOrcamento)}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-white">
                      {orc.clienteNome || orc.cliente?.razaoSocial || '-'}
                    </td>
                    <td className="px-3 py-2.5 text-[#D4D4D8]">{orc.equipamento}</td>
                    <td className="px-3 py-2.5 text-[#A1A1AA]">
                      <span className="text-white font-medium">
                        {orc.excluidoPor || 'Administrador'}
                      </span>
                      {orc.excluidoEm
                        ? ` · ${new Date(orc.excluidoEm).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : ''}
                    </td>
                    <td className="px-3 py-2.5 text-red-300 max-w-xs">
                      {orc.motivoExclusao || '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => loadOrcamento(orc)}
                        className="text-xs font-bold text-[#A1A1AA] hover:text-white hover:underline"
                      >
                        Visualizar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Justificativa de Exclusão */}
      {deleteTarget && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Trash2 className="h-4 w-4 text-[#CF171F]" />
                Justificativa de Exclusão
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={confirmDeleteOrcamento} className="space-y-3 text-xs">
              <div className="rounded-lg border border-[#3F3F46] bg-[#18181B] p-3 space-y-1">
                <p className="text-[#A1A1AA]">
                  Cliente:{' '}
                  <strong className="text-white">
                    {deleteTarget.clienteNome || deleteTarget.cliente?.razaoSocial || '-'}
                  </strong>
                </p>
                <p className="text-[#A1A1AA]">
                  Equipamento:{' '}
                  <strong className="text-white">{deleteTarget.equipamento}</strong> ·{' '}
                  {formatDateBR(deleteTarget.dataOrcamento)}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block font-semibold text-[#D4D4D8]">
                  Motivo / Justificativa da exclusão *
                </label>
                <textarea
                  rows={3}
                  required
                  value={deleteMotivo}
                  onChange={(e) => setDeleteMotivo(e.target.value)}
                  placeholder="Descreva o motivo da exclusão (ficará salvo no histórico)..."
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={deleting || !deleteMotivo.trim()}
                  className="rounded-lg bg-[#B9141A] px-4 py-2 font-bold text-white hover:bg-[#CF171F] disabled:opacity-50"
                >
                  {deleting ? 'Excluindo...' : 'Confirmar Exclusão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
