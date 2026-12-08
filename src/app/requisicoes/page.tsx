'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { formatDateBR, todayISO } from '@/lib/format';

interface UsuarioOption {
  id: string;
  nome: string;
  cargo: string;
}

interface RequisicaoItemInput {
  item: string;
  quantidade: number;
  dataItem: string;
  comprou: boolean;
}

interface RequisicaoRow {
  id: string;
  solicitanteId: string;
  dataSolicitacao: string;
  observacoes: string | null;
  solicitante: UsuarioOption;
  itens: Array<{
    id: string;
    item: string;
    quantidade: number;
    dataItem: string;
    comprou: boolean;
  }>;
}

function createEmptyItems(count = 8): RequisicaoItemInput[] {
  const today = todayISO();
  return Array.from({ length: count }, () => ({
    item: '',
    quantidade: 1,
    dataItem: today,
    comprou: false,
  }));
}

export default function RequisicoesPage() {
  const [requisicoes, setRequisicoes] = useState<RequisicaoRow[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioOption[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [solicitanteId, setSolicitanteId] = useState('');
  const [dataSolicitacao, setDataSolicitacao] = useState(todayISO());
  const [observacoes, setObservacoes] = useState('');
  const [itens, setItens] = useState<RequisicaoItemInput[]>(createEmptyItems(8));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const res = await fetch('/api/requisicoes');
    if (res.ok) {
      const json = await res.json();
      setRequisicoes(json.requisicoes ?? []);
      setUsuarios(json.usuarios ?? []);
      if (!solicitanteId && json.usuarios?.[0]) {
        setSolicitanteId(json.usuarios[0].id);
      }
    }
  }, [solicitanteId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addItem = () => {
    setItens((prev) => [
      ...prev,
      { item: '', quantidade: 1, dataItem: dataSolicitacao, comprou: false },
    ]);
  };

  const updateItem = (
    idx: number,
    field: keyof RequisicaoItemInput,
    value: string | number | boolean
  ) => {
    setItens((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeItem = (idx: number) => {
    setItens((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );
  };

  const handleClear = () => {
    setEditingId(null);
    setDataSolicitacao(todayISO());
    setObservacoes('');
    setItens(createEmptyItems(8));
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/requisicoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          solicitanteId,
          dataSolicitacao,
          observacoes,
          itens,
        }),
      });
      if (res.ok) {
        setFeedback('Requisição de oficina salva com sucesso!');
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const loadRequisicao = (req: RequisicaoRow) => {
    setEditingId(req.id);
    setSolicitanteId(req.solicitanteId);
    setDataSolicitacao(req.dataSolicitacao);
    setObservacoes(req.observacoes || '');
    setItens(
      req.itens.length > 0
        ? req.itens.map((i) => ({
            item: i.item,
            quantidade: i.quantidade,
            dataItem: i.dataItem,
            comprou: i.comprou,
          }))
        : createEmptyItems(6)
    );
    setFeedback(null);
  };

  const deleteRequisicao = async (id: string) => {
    await fetch(`/api/requisicoes?id=${id}`, { method: 'DELETE' });
    if (editingId === id) handleClear();
    await loadData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
          <ClipboardList className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-white">Requisição de Oficina</h1>
          <p className="text-xs text-[#A1A1AA]">
            Solicitação interna de peças, ferramentas e insumos
          </p>
        </div>
      </div>

      {feedback && (
        <div className="no-print flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {feedback}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Top Selector */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
            <div className="md:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Solicitante
              </label>
              <select
                value={solicitanteId}
                onChange={(e) => setSolicitanteId(e.target.value)}
                required
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              >
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome} ({u.cargo})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Data da Solicitação
              </label>
              <input
                type="date"
                value={dataSolicitacao}
                onChange={(e) => setDataSolicitacao(e.target.value)}
                required
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="no-print md:col-span-3 flex justify-end">
              <button
                type="button"
                onClick={addItem}
                className="inline-flex w-full md:w-auto items-center justify-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
              >
                <Plus className="h-4 w-4" />
                Adicionar Item
              </button>
            </div>
          </div>
        </div>

        {/* Spreadsheet-style Control Table with Red Header */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#B9141A] text-white">
                  <th className="border-r border-white/20 px-4 py-2.5 font-bold">
                    Item
                  </th>
                  <th className="w-28 border-r border-white/20 px-3 py-2.5 font-bold text-center">
                    Quantidade
                  </th>
                  <th className="w-40 border-r border-white/20 px-3 py-2.5 font-bold text-center">
                    Data
                  </th>
                  <th className="w-40 border-r border-white/20 px-3 py-2.5 font-bold text-center">
                    Comprou
                  </th>
                  <th className="no-print w-16 px-3 py-2.5 font-bold text-center">
                    Excluir
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {itens.map((row, idx) => (
                  <tr key={idx} className="bg-[#27272A]">
                    <td className="border-r border-[#3F3F46] px-2 py-1.5">
                      <input
                        value={row.item}
                        onChange={(e) => updateItem(idx, 'item', e.target.value)}
                        placeholder="Descrição do item requisitado..."
                        className="w-full rounded bg-[#18181B] px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-[#B9141A]"
                      />
                    </td>
                    <td className="border-r border-[#3F3F46] px-2 py-1.5">
                      <input
                        type="number"
                        min={1}
                        value={row.quantidade}
                        onChange={(e) =>
                          updateItem(idx, 'quantidade', Number(e.target.value) || 1)
                        }
                        className="w-full rounded bg-[#18181B] px-2 py-1.5 text-center text-xs text-white outline-none focus:ring-1 focus:ring-[#B9141A]"
                      />
                    </td>
                    <td className="border-r border-[#3F3F46] px-2 py-1.5">
                      <input
                        type="date"
                        value={row.dataItem}
                        onChange={(e) => updateItem(idx, 'dataItem', e.target.value)}
                        className="w-full rounded bg-[#18181B] px-2 py-1.5 text-xs text-white outline-none"
                      />
                    </td>
                    <td className="border-r border-[#3F3F46] px-3 py-1.5 text-center">
                      <div className="inline-flex items-center gap-3 text-[11px] font-bold">
                        <label className="inline-flex cursor-pointer items-center gap-1">
                          <input
                            type="radio"
                            name={`comprou-${idx}`}
                            checked={row.comprou === true}
                            onChange={() => updateItem(idx, 'comprou', true)}
                            className="accent-emerald-500"
                          />
                          <span className={row.comprou ? 'text-emerald-400' : 'text-[#A1A1AA]'}>
                            SIM
                          </span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1">
                          <input
                            type="radio"
                            name={`comprou-${idx}`}
                            checked={row.comprou === false}
                            onChange={() => updateItem(idx, 'comprou', false)}
                            className="accent-[#B9141A]"
                          />
                          <span className={!row.comprou ? 'text-white' : 'text-[#A1A1AA]'}>
                            NÃO
                          </span>
                        </label>
                      </div>
                    </td>
                    <td className="no-print px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-[#F87171]"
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

        {/* Observações + Bottom Action Bar */}
        <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-white">
              Observações
            </label>
            <textarea
              rows={2}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Digite observações adicionais, se necessário..."
              className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white outline-none focus:border-[#B9141A]"
            />
          </div>

          <div className="no-print grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3F3F46] bg-[#18181B] py-2.5 text-xs font-bold text-white hover:bg-white/5"
            >
              <Printer className="h-4 w-4" /> Imprimir
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3F3F46] bg-[#18181B] py-2.5 text-xs font-bold text-[#D4D4D8] hover:bg-white/5"
            >
              <RefreshCw className="h-4 w-4" /> Limpar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B9141A] py-2.5 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Salvando...' : 'Salvar Requisição'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3F3F46] bg-[#2D2D30] py-2.5 text-xs font-bold text-white hover:bg-white/10"
            >
              <Download className="h-4 w-4" /> Exportar PDF
            </button>
          </div>
        </div>
      </form>

      {/* Saved Requisitions History */}
      <div className="no-print rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
          <h3 className="text-xs font-bold text-white">Requisições Registradas</h3>
        </div>
        <div className="divide-y divide-[#3F3F46]">
          {requisicoes.map((req) => (
            <div
              key={req.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs hover:bg-[#2D2D30]/60"
            >
              <div>
                <p className="font-bold text-white">
                  {req.solicitante.nome} ·{' '}
                  <span className="font-normal text-[#A1A1AA]">
                    {formatDateBR(req.dataSolicitacao)}
                  </span>
                </p>
                <p className="text-[11px] text-[#A1A1AA]">
                  {req.itens.length} itens ({req.itens.filter((i) => i.comprou).length} comprados)
                  {req.observacoes ? ` · ${req.observacoes}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => loadRequisicao(req)}
                  className="font-bold text-[#CF171F] hover:underline"
                >
                  Abrir
                </button>
                <button
                  type="button"
                  onClick={() => deleteRequisicao(req.id)}
                  className="text-[#A1A1AA] hover:text-[#F87171]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
