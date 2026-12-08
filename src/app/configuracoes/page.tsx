'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Cpu,
  Edit3,
  Plus,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';

interface ClienteItem {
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
  contratoAtivo: boolean;
}

interface EquipamentoItem {
  id: string;
  descricao: string;
  marca: string;
  numeroSerie: string;
  tensao: string | null;
  horimetro: string | null;
  status: string;
}

interface UsuarioItem {
  id: string;
  nome: string;
  cargo: string;
  email: string;
  perfil: string;
  ativo: boolean;
}

export default function ConfiguracoesPage() {
  const [tab, setTab] = useState<'clientes' | 'equipamentos' | 'usuarios'>('clientes');
  const [clientes, setClientes] = useState<ClienteItem[]>([]);
  const [equipamentos, setEquipamentos] = useState<EquipamentoItem[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioItem[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  const loadData = useCallback(async () => {
    const res = await fetch('/api/configuracoes');
    if (res.ok) {
      const json = await res.json();
      setClientes(json.clientes ?? []);
      setEquipamentos(json.equipamentos ?? []);
      setUsuarios(json.usuarios ?? []);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (initial?: Record<string, unknown>) => {
    if (initial) {
      setFormData(initial);
    } else if (tab === 'clientes') {
      setFormData({ uf: 'SP', contratoAtivo: true });
    } else if (tab === 'equipamentos') {
      setFormData({ status: 'disponivel' });
    } else {
      setFormData({ perfil: 'tecnico', ativo: true });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const entity =
      tab === 'clientes'
        ? 'cliente'
        : tab === 'equipamentos'
        ? 'equipamento'
        : 'usuario';
    await fetch('/api/configuracoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, data: formData }),
    });
    setModalOpen(false);
    await loadData();
  };

  const handleDelete = async (entity: string, id: string) => {
    await fetch(`/api/configuracoes?entity=${entity}&id=${id}`, {
      method: 'DELETE',
    });
    await loadData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B9141A]/15 text-[#CF171F] border border-[#B9141A]/30">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">Configurações</h1>
            <p className="text-xs text-[#A1A1AA]">
              Cadastros gerais de Clientes, Equipamentos e Equipe Técnica
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#B9141A] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF171F]"
        >
          <Plus className="h-4 w-4" />
          {tab === 'clientes'
            ? 'Novo Cliente'
            : tab === 'equipamentos'
            ? 'Novo Equipamento'
            : 'Novo Usuário'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#3F3F46] pb-3">
        <button
          type="button"
          onClick={() => setTab('clientes')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            tab === 'clientes'
              ? 'bg-[#B9141A] text-white'
              : 'bg-[#27272A] text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Clientes ({clientes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('equipamentos')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            tab === 'equipamentos'
              ? 'bg-[#B9141A] text-white'
              : 'bg-[#27272A] text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Cpu className="h-4 w-4" />
          Equipamentos ({equipamentos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('usuarios')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            tab === 'usuarios'
              ? 'bg-[#B9141A] text-white'
              : 'bg-[#27272A] text-[#A1A1AA] hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" />
          Usuários e Técnicos ({usuarios.length})
        </button>
      </div>

      {/* Tables */}
      <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'clientes' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#2D2D30] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Razão Social</th>
                  <th className="px-3 py-3 font-semibold">CNPJ / CPF</th>
                  <th className="px-3 py-3 font-semibold">Cidade / UF</th>
                  <th className="px-3 py-3 font-semibold">Telefone</th>
                  <th className="px-3 py-3 font-semibold">Contrato Manutenção</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-[#2D2D30]/60">
                    <td className="px-4 py-2.5 font-semibold text-white">
                      {c.razaoSocial}
                    </td>
                    <td className="px-3 py-2.5 text-[#D4D4D8]">{c.cnpjCpf}</td>
                    <td className="px-3 py-2.5 text-[#A1A1AA]">
                      {c.cidade} - {c.uf}
                    </td>
                    <td className="px-3 py-2.5 text-[#A1A1AA]">{c.telefone || '-'}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          c.contratoAtivo
                            ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                            : 'border-zinc-500/30 bg-zinc-500/20 text-zinc-400'
                        }`}
                      >
                        {c.contratoAtivo ? 'Ativo' : 'Avulso'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(c as unknown as Record<string, unknown>)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-white mr-1"
                      >
                        <Edit3 className="inline h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete('cliente', c.id)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-[#F87171]"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'equipamentos' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#2D2D30] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Descrição</th>
                  <th className="px-3 py-3 font-semibold">Marca</th>
                  <th className="px-3 py-3 font-semibold">Nº de Série</th>
                  <th className="px-3 py-3 font-semibold">Tensão / Horímetro</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {equipamentos.map((eq) => (
                  <tr key={eq.id} className="hover:bg-[#2D2D30]/60">
                    <td className="px-4 py-2.5 font-semibold text-white">
                      {eq.descricao}
                    </td>
                    <td className="px-3 py-2.5 text-[#D4D4D8]">{eq.marca}</td>
                    <td className="px-3 py-2.5 font-mono text-[#A1A1AA]">
                      {eq.numeroSerie}
                    </td>
                    <td className="px-3 py-2.5 text-[#A1A1AA]">
                      {eq.tensao || '-'} · {eq.horimetro || '-'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          eq.status === 'disponivel'
                            ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                            : eq.status === 'locado'
                            ? 'border-blue-500/30 bg-blue-500/20 text-blue-300'
                            : 'border-amber-500/30 bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {eq.status === 'disponivel'
                          ? 'Disponível'
                          : eq.status === 'locado'
                          ? 'Locado'
                          : 'Manutenção'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(eq as unknown as Record<string, unknown>)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-white mr-1"
                      >
                        <Edit3 className="inline h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete('equipamento', eq.id)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-[#F87171]"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'usuarios' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3F3F46] bg-[#2D2D30] text-[11px] text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nome</th>
                  <th className="px-3 py-3 font-semibold">Cargo</th>
                  <th className="px-3 py-3 font-semibold">E-mail</th>
                  <th className="px-3 py-3 font-semibold">Perfil</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F3F46]">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-[#2D2D30]/60">
                    <td className="px-4 py-2.5 font-semibold text-white">{u.nome}</td>
                    <td className="px-3 py-2.5 text-[#D4D4D8]">{u.cargo}</td>
                    <td className="px-3 py-2.5 text-[#A1A1AA]">{u.email}</td>
                    <td className="px-3 py-2.5 uppercase text-[10px] font-bold text-[#D4D4D8]">
                      {u.perfil}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                          u.ativo
                            ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                            : 'border-zinc-500/30 bg-zinc-500/20 text-zinc-400'
                        }`}
                      >
                        {u.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(u as unknown as Record<string, unknown>)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-white mr-1"
                      >
                        <Edit3 className="inline h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete('usuario', u.id)}
                        className="rounded p-1 text-[#A1A1AA] hover:text-[#F87171]"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CRUD Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#3F3F46] pb-3">
              <h3 className="text-sm font-bold text-white">
                {tab === 'clientes'
                  ? 'Cadastro de Cliente'
                  : tab === 'equipamentos'
                  ? 'Cadastro de Equipamento'
                  : 'Cadastro de Usuário / Técnico'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              {tab === 'clientes' && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold text-[#D4D4D8]">
                      Razão Social *
                    </label>
                    <input
                      required
                      value={String(formData.razaoSocial || '')}
                      onChange={(e) =>
                        setFormData({ ...formData, razaoSocial: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        CNPJ / CPF *
                      </label>
                      <input
                        required
                        value={String(formData.cnpjCpf || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, cnpjCpf: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Inscrição Estadual
                      </label>
                      <input
                        value={String(formData.ie || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, ie: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#D4D4D8]">
                      Endereço
                    </label>
                    <input
                      value={String(formData.endereco || '')}
                      onChange={(e) =>
                        setFormData({ ...formData, endereco: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Cidade
                      </label>
                      <input
                        value={String(formData.cidade || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, cidade: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        UF
                      </label>
                      <input
                        maxLength={2}
                        value={String(formData.uf || 'SP')}
                        onChange={(e) =>
                          setFormData({ ...formData, uf: e.target.value.toUpperCase() })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Telefone
                      </label>
                      <input
                        value={String(formData.telefone || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, telefone: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 pt-1 text-[#D4D4D8]">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.contratoAtivo)}
                      onChange={(e) =>
                        setFormData({ ...formData, contratoAtivo: e.target.checked })
                      }
                      className="accent-[#B9141A]"
                    />
                    Possui Contrato de Manutenção Ativo
                  </label>
                </>
              )}

              {tab === 'equipamentos' && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold text-[#D4D4D8]">
                      Descrição *
                    </label>
                    <input
                      required
                      value={String(formData.descricao || '')}
                      onChange={(e) =>
                        setFormData({ ...formData, descricao: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Marca *
                      </label>
                      <input
                        required
                        value={String(formData.marca || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, marca: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Nº de Série
                      </label>
                      <input
                        value={String(formData.numeroSerie || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, numeroSerie: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Tensão
                      </label>
                      <input
                        value={String(formData.tensao || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, tensao: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Horímetro
                      </label>
                      <input
                        value={String(formData.horimetro || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, horimetro: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Status
                      </label>
                      <select
                        value={String(formData.status || 'disponivel')}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-2.5 py-2 text-white"
                      >
                        <option value="disponivel">Disponível</option>
                        <option value="locado">Locado</option>
                        <option value="manutencao">Manutenção</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {tab === 'usuarios' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Nome *
                      </label>
                      <input
                        required
                        value={String(formData.nome || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, nome: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Cargo
                      </label>
                      <input
                        value={String(formData.cargo || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, cargo: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        E-mail *
                      </label>
                      <input
                        type="email"
                        required
                        value={String(formData.email || '')}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#D4D4D8]">
                        Perfil
                      </label>
                      <select
                        value={String(formData.perfil || 'tecnico')}
                        onChange={(e) =>
                          setFormData({ ...formData, perfil: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                      >
                        <option value="admin">Administrador</option>
                        <option value="tecnico">Técnico</option>
                        <option value="oficina">Oficina</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[#D4D4D8]">
                      Senha (opcional ao editar)
                    </label>
                    <input
                      type="password"
                      value={String(formData.senha || '')}
                      onChange={(e) =>
                        setFormData({ ...formData, senha: e.target.value })
                      }
                      placeholder="Padrão: g2a2026"
                      className="w-full rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-white"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 border-t border-[#3F3F46] pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#3F3F46] px-4 py-2 font-semibold text-[#D4D4D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#B9141A] px-4 py-2 font-bold text-white hover:bg-[#CF171F]"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
