'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  DollarSign,
  Download,
  Eye,
  FileText,
  Printer,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { addExactDays, formatBRL, formatDateBR, todayISO } from '@/lib/format';

interface ClienteFull {
  id: string;
  razaoSocial: string;
  cnpjCpf: string;
  ie: string | null;
  endereco: string;
  bairro: string | null;
  cidade: string;
  uf: string;
  cep: string | null;
  telefone: string | null;
}

interface LocacaoFull {
  id: string;
  numeroLocacao: string;
  clienteId: string;
  dataInicio: string;
  dataVencimento: string;
  valorMensal: number;
  cliente: ClienteFull;
  equipamento: { id: string; descricao: string };
}

interface DocumentoRow {
  id: string;
  numeroRecibo: string;
  locacaoId: string | null;
  clienteId: string;
  equipamentoNome: string | null;
  tipo: string;
  periodoInicio: string;
  periodoFim: string;
  dataEmissao: string;
  dataVencimento: string;
  formaPagamento: string;
  valor: number;
  observacoes: string | null;
  status: string;
  cliente: ClienteFull;
}

export function DocumentoFiscalWorkspace({ tipo }: { tipo: 'fatura' | 'recibo' }) {
  const isRecibo = tipo === 'recibo';

  const [documentos, setDocumentos] = useState<DocumentoRow[]>([]);
  const [clientes, setClientes] = useState<ClienteFull[]>([]);
  const [locacoes, setLocacoes] = useState<LocacaoFull[]>([]);
  const [search, setSearch] = useState('');

  // Form state
  const [clienteId, setClienteId] = useState('');
  const [locacaoId, setLocacaoId] = useState('');
  const [numeroRecibo, setNumeroRecibo] = useState('');
  const [equipamentoNome, setEquipamentoNome] = useState('');
  const [periodoInicio, setPeriodoInicio] = useState(todayISO());
  const [periodoFim, setPeriodoFim] = useState(todayISO());
  const [dataEmissao, setDataEmissao] = useState(todayISO());
  const [dataVencimento, setDataVencimento] = useState(todayISO());
  const [formaPagamento, setFormaPagamento] = useState(
    isRecibo ? 'BOLETO BANCÁRIO' : 'BOLETO'
  );
  const [valor, setValor] = useState('2530.00');
  const [observacoes, setObservacoes] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/documentos?tipo=${tipo}&q=${encodeURIComponent(search)}`);
    if (res.ok) {
      const json = await res.json();
      setDocumentos(json.documentos ?? []);
      setClientes(json.clientes ?? []);
      setLocacoes(json.locacoes ?? []);

      if (!clienteId && json.documentos?.[0]) {
        const d = json.documentos[0] as DocumentoRow;
        setClienteId(d.clienteId);
        setLocacaoId(d.locacaoId || '');
        setNumeroRecibo(d.numeroRecibo);
        setEquipamentoNome(d.equipamentoNome || '');
        setPeriodoInicio(d.periodoInicio);
        setPeriodoFim(d.periodoFim);
        setDataEmissao(d.dataEmissao);
        setDataVencimento(d.dataVencimento);
        setFormaPagamento(d.formaPagamento);
        setValor(String(d.valor));
        setObservacoes(d.observacoes || '');
      } else if (!clienteId && json.clientes?.[0]) {
        setClienteId(json.clientes[0].id);
        setNumeroRecibo(isRecibo ? '00188' : '0001183');
      }
    }
  }, [tipo, search, clienteId, isRecibo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectLocacao = (selectedLocId: string) => {
    setLocacaoId(selectedLocId);
    const found = locacoes.find((l) => l.id === selectedLocId);
    if (found) {
      setClienteId(found.clienteId);
      setNumeroRecibo(found.numeroLocacao);
      setEquipamentoNome(found.equipamento.descricao);
      setPeriodoInicio(found.dataInicio);
      setPeriodoFim(found.dataVencimento);
      setValor(found.valorMensal.toFixed(2));
      setObservacoes(`LOCAÇÃO DE EQUIPAMENTO ${found.equipamento.descricao}`);
    }
  };

  const handleClear = () => {
    setLocacaoId('');
    setNumeroRecibo(isRecibo ? `00${Math.floor(190 + Math.random() * 80)}` : `000${Math.floor(1185 + Math.random() * 90)}`);
    setEquipamentoNome('');
    setPeriodoInicio(todayISO());
    setPeriodoFim(todayISO());
    setDataEmissao(todayISO());
    setDataVencimento(todayISO());
    setValor('0.00');
    setObservacoes('');
    setMessage(null);
  };

  const handleSave = async (andPrint = false) => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/documentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numeroRecibo,
          locacaoId: locacaoId || null,
          clienteId,
          equipamentoNome,
          tipo,
          periodoInicio,
          periodoFim,
          dataEmissao,
          dataVencimento,
          formaPagamento,
          valor: Number(valor),
          observacoes,
          status: isRecibo ? 'emitido' : 'salvo',
        }),
      });
      if (res.ok) {
        setMessage(
          isRecibo
            ? 'Recibo salvo e emitido com sucesso!'
            : 'Fatura salva com sucesso!'
        );
        await loadData();
        if (andPrint) {
          setTimeout(() => window.print(), 150);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const loadIntoPreview = (doc: DocumentoRow) => {
    setClienteId(doc.clienteId);
    setLocacaoId(doc.locacaoId || '');
    setNumeroRecibo(doc.numeroRecibo);
    setEquipamentoNome(doc.equipamentoNome || '');
    setPeriodoInicio(doc.periodoInicio);
    setPeriodoFim(doc.periodoFim);
    setDataEmissao(doc.dataEmissao);
    setDataVencimento(doc.dataVencimento);
    setFormaPagamento(doc.formaPagamento);
    setValor(doc.valor.toFixed(2));
    setObservacoes(doc.observacoes || '');
  };

  const toggleStatus = async (doc: DocumentoRow) => {
    const next =
      doc.status === 'salvo'
        ? 'emitido'
        : doc.status === 'emitido'
        ? 'pago'
        : 'salvo';
    await fetch('/api/documentos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: doc.id, status: next }),
    });
    await loadData();
  };

  const deleteDoc = async (id: string) => {
    await fetch(`/api/documentos?id=${id}`, { method: 'DELETE' });
    await loadData();
  };

  const selectedClient = clientes.find((c) => c.id === clienteId);
  const selectedLocacao = locacoes.find((l) => l.id === locacaoId);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
          {isRecibo ? <FileText className="h-5 w-5" /> : <DollarSign className="h-5 w-5" />}
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-white">
            {isRecibo ? 'Recibos de Aluguel' : 'Faturas de Locação'}
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Preenchimento automático e pré-visualização oficial A4 para PDF
          </p>
        </div>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Form */}
        <div className="no-print xl:col-span-5 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4 space-y-4">
          <div className="border-b border-[#3F3F46] pb-2.5">
            <h2 className="text-sm font-bold text-white">
              {isRecibo ? 'Dados do Recibo' : 'Dados da Locação'}
            </h2>
          </div>

          {message && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">
              {message}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Cliente *
              </label>
              <select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.razaoSocial}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Vincular Locação Nº
                </label>
                <select
                  value={locacaoId}
                  onChange={(e) => handleSelectLocacao(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                >
                  <option value="">Preenchimento manual</option>
                  {locacoes.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.numeroLocacao} — {l.cliente.razaoSocial}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  {isRecibo ? 'Nº do Recibo *' : 'Nº da Fatura *'}
                </label>
                <input
                  value={numeroRecibo}
                  onChange={(e) => setNumeroRecibo(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Equipamento
              </label>
              <input
                value={equipamentoNome}
                onChange={(e) => setEquipamentoNome(e.target.value)}
                placeholder="Ex: 1 COMPRESSOR ATLAS COPCO GA15+FF"
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Período Início
                </label>
                <input
                  type="date"
                  value={periodoInicio}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPeriodoInicio(v);
                    if (v) {
                      // 30 dias corridos contando a data selecionada (inclusivo)
                      setPeriodoFim(addExactDays(v, 29));
                    }
                  }}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Período Término
                </label>
                <input
                  type="date"
                  value={periodoFim}
                  onChange={(e) => setPeriodoFim(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Data Emissão
                </label>
                <input
                  type="date"
                  value={dataEmissao}
                  onChange={(e) => setDataEmissao(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#D4D4D8]">
                  Vencimento
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[7, 10, 15, 21].map((dias) => {
                    const targetDate = addExactDays(dataEmissao || todayISO(), dias);
                    const isSelected = dataVencimento === targetDate;
                    return (
                      <button
                        key={dias}
                        type="button"
                        onClick={() => setDataVencimento(targetDate)}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                          isSelected
                            ? 'border-[#B9141A] bg-[#B9141A] text-white'
                            : 'border-[#3F3F46] bg-[#18181B] text-[#A1A1AA] hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {dias} dias
                      </button>
                    );
                  })}
                </div>
              </div>
              <input
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Forma de Pagamento
              </label>
              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              >
                <option value="BOLETO">BOLETO</option>
                <option value="BOLETO BANCÁRIO">BOLETO BANCÁRIO</option>
                <option value="PIX">PIX</option>
                <option value="TRANSFERÊNCIA">TRANSFERÊNCIA BANCÁRIA</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4D4D8]">
                Observações
              </label>
              <textarea
                rows={2}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Informações complementares do documento..."
                className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg border border-[#3F3F46] bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-[#D4D4D8] hover:bg-white/5"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3F3F46] bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/5"
              >
                <Eye className="h-3.5 w-3.5" />
                Imprimir / PDF
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#B9141A]/25 hover:bg-[#CF171F] disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5" />
                {saving ? 'Salvando...' : 'Salvar / Exportar PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live A4 Official Sheet Preview */}
        <div className="xl:col-span-7 rounded-xl border border-[#3F3F46] bg-[#27272A] p-4">
          <div className="no-print mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold text-white">
              Visualização do {isRecibo ? 'Recibo' : 'Documento'} (Folha A4)
            </h2>
            <span className="text-[11px] text-[#A1A1AA]">
              Pré-visualização em tempo real
            </span>
          </div>

          <div className="print-only-sheet mx-auto bg-white text-zinc-900 rounded-md shadow-xl p-6 sm:p-8 text-[11px] leading-relaxed">
            {/* Official Company Header */}
            <div className="flex items-start justify-between border-b-2 border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/g2a-logo.png"
                  alt="G2A Máquinas & Compressores"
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
                  {isRecibo ? 'RECIBO DE ALUGUEL' : 'FATURA DE LOCAÇÃO'}
                </p>
                <p className="mt-1.5 text-xs font-extrabold text-zinc-900">
                  Nº: {numeroRecibo || '---'}
                </p>
                <p className="text-[10px] text-zinc-600">
                  Emissão: {formatDateBR(dataEmissao)}
                </p>
              </div>
            </div>

            {/* Client Block */}
            <div className="mt-4 rounded border border-zinc-300 p-3">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {isRecibo ? 'LOCATÁRIO' : 'DESTINATÁRIO'}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <p className="col-span-2">
                  <span className="font-bold">Razão Social / Nome: </span>
                  {selectedClient?.razaoSocial || '---'}
                </p>
                <p>
                  <span className="font-bold">CNPJ / CPF: </span>
                  {selectedClient?.cnpjCpf || '---'}
                </p>
                <p>
                  <span className="font-bold">Inscrição Estadual: </span>
                  {selectedClient?.ie || '---'}
                </p>
                <p className="col-span-2">
                  <span className="font-bold">Endereço: </span>
                  {selectedClient?.endereco || '---'}
                  {selectedClient?.bairro ? ` · ${selectedClient.bairro}` : ''}
                </p>
                <p>
                  <span className="font-bold">Cidade / UF: </span>
                  {selectedClient ? `${selectedClient.cidade} - ${selectedClient.uf}` : '---'}
                </p>
                <p>
                  <span className="font-bold">Telefone: </span>
                  {selectedClient?.telefone || '---'}
                </p>
              </div>
            </div>

            {isRecibo && (
              <p className="mt-4 rounded bg-zinc-100 px-3 py-2 text-center font-semibold text-zinc-800">
                Recebi a quantia de{' '}
                <span className="font-black text-[#B9141A]">
                  {formatBRL(Number(valor) || 0)}
                </span>{' '}
                referente ao aluguel do equipamento abaixo discriminado.
              </p>
            )}

            {/* Equipment & Payment Table */}
            <div className="mt-4 rounded border border-zinc-300 p-3 space-y-2">
              <div className="border-b border-zinc-200 pb-2">
                <span className="text-[10px] font-bold uppercase text-zinc-500">
                  EQUIPAMENTO LOCADO
                </span>
                <p className="text-xs font-extrabold text-zinc-900">
                  {equipamentoNome || selectedLocacao?.equipamento.descricao || '---'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <p>
                  <span className="font-bold">Contrato / Locação: </span>
                  {selectedLocacao?.numeroLocacao || numeroRecibo}
                </p>
                <p>
                  <span className="font-bold">Forma de Pagamento: </span>
                  {formaPagamento}
                </p>
                <p>
                  <span className="font-bold">Período de Cobrança: </span>
                  {formatDateBR(periodoInicio)} a {formatDateBR(periodoFim)}
                </p>
                <p>
                  <span className="font-bold">Data de Vencimento: </span>
                  {formatDateBR(dataVencimento)}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-200 pt-2.5">
                <span className="font-bold uppercase text-zinc-600">Valor Total:</span>
                <span className="text-base font-black text-zinc-900">
                  {formatBRL(Number(valor) || 0)}
                </span>
              </div>
            </div>

            {/* Observações */}
            <div className="mt-4 rounded border border-zinc-300 p-3">
              <p className="text-[10px] font-bold uppercase text-zinc-500">Observações</p>
              <p className="mt-1 text-zinc-800 whitespace-pre-line">
                {observacoes || 'Locação de equipamento conforme condições contratuais vigentes.'}
              </p>
            </div>

            {/* Signature */}
            <div className="mt-8 flex items-end justify-between border-t border-zinc-300 pt-4 text-[10px] text-zinc-600">
              <span>Valinhos, {formatDateBR(dataEmissao)}</span>
              <div className="w-60 border-t border-zinc-700 pt-1 text-center font-bold text-zinc-800">
                F.H. COMPRESSORES LTDA / G2A COMPRESSORES
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Table: Saved Documents */}
      <div className="no-print rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3F3F46] bg-[#2D2D30] px-4 py-3">
          <h3 className="text-xs font-bold text-white">
            {isRecibo ? 'Recibos Emitidos' : 'Faturas Salvas'}
          </h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar cliente ou nº..."
                className="rounded-lg border border-[#3F3F46] bg-[#18181B] py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-[#B9141A]"
              />
            </div>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1 rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-1.5 text-xs text-[#D4D4D8] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Atualizar
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3F3F46] bg-[#212124] text-[11px] text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Nº</th>
                <th className="px-3 py-2.5 font-semibold">Cliente</th>
                <th className="px-3 py-2.5 font-semibold">Período</th>
                <th className="px-3 py-2.5 font-semibold">Data Emissão</th>
                <th className="px-3 py-2.5 font-semibold">Vencimento</th>
                <th className="px-3 py-2.5 font-semibold">Valor</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {documentos.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#2D2D30]/60 transition">
                  <td className="px-4 py-2.5 font-mono font-bold text-white">
                    {doc.numeroRecibo}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-white">
                    {doc.cliente.razaoSocial}
                  </td>
                  <td className="px-3 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(doc.periodoInicio)} a {formatDateBR(doc.periodoFim)}
                  </td>
                  <td className="px-3 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(doc.dataEmissao)}
                  </td>
                  <td className="px-3 py-2.5 text-[#A1A1AA]">
                    {formatDateBR(doc.dataVencimento)}
                  </td>
                  <td className="px-3 py-2.5 font-bold text-white">
                    {formatBRL(doc.valor)}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleStatus(doc)}
                      title="Clique para alternar status"
                      className={`rounded border px-2.5 py-0.5 text-[10px] font-bold ${
                        doc.status === 'pago'
                          ? 'border-blue-500/30 bg-blue-500/20 text-blue-300'
                          : doc.status === 'emitido'
                          ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-300'
                          : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {doc.status === 'pago'
                        ? 'Pago'
                        : doc.status === 'emitido'
                        ? 'Emitido'
                        : 'Salvo'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => loadIntoPreview(doc)}
                        title="Carregar na visualização"
                        className="rounded p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          loadIntoPreview(doc);
                          setTimeout(() => window.print(), 150);
                        }}
                        title="Exportar PDF"
                        className="rounded p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDoc(doc.id)}
                        title="Excluir"
                        className="rounded p-1.5 text-[#A1A1AA] hover:bg-[#B9141A]/20 hover:text-[#F87171]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
