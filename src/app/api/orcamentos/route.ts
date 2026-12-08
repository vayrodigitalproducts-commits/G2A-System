import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const [orcamentos, orcamentosExcluidos, equipamentos] = await Promise.all([
    prisma.orcamentoOficina.findMany({
      where: { excluido: false },
      include: {
        cliente: true,
        itens: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.orcamentoOficina.findMany({
      where: { excluido: true },
      include: {
        cliente: true,
        itens: true,
      },
      orderBy: { excluidoEm: 'desc' },
    }),
    prisma.equipamento.findMany({ orderBy: { descricao: 'asc' } }),
  ]);

  return NextResponse.json({ orcamentos, orcamentosExcluidos, equipamentos });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    id,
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
  } = body;

  if (!clienteNome?.trim() || !equipamento?.trim()) {
    return NextResponse.json(
      { error: 'Informe o nome do cliente e o equipamento.' },
      { status: 400 }
    );
  }

  const validItens = (Array.isArray(itens) ? itens : [])
    .filter((i) => i.descricaoPeca?.trim())
    .map((i) => ({
      descricaoPeca: String(i.descricaoPeca).trim(),
      quantidade: Math.max(1, Number(i.quantidade) || 1),
      estadoItem: String(i.estadoItem || 'Substituir'),
    }));

  if (id) {
    return NextResponse.json(
      { error: 'Orçamento já salvo e finalizado não pode ser alterado.' },
      { status: 403 }
    );
  }

  const created = await prisma.orcamentoOficina.create({
    data: {
      clienteId: null,
      clienteNome: String(clienteNome).trim(),
      realizadoPor: realizadoPor?.trim() || null,
      dataOrcamento,
      equipamento: String(equipamento).trim(),
      marca: marca || null,
      numeroSerie: numeroSerie || null,
      tensao: tensao || null,
      horimetro: horimetro || null,
      observacoes: observacoes || null,
      status: status || 'aberto',
      itens: { create: validItens },
    },
    include: { cliente: true, itens: true },
  });

  return NextResponse.json({ orcamento: created });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { id, status } = body;
  if (!id || !status) {
    return NextResponse.json({ error: 'ID e status obrigatórios.' }, { status: 400 });
  }

  const updated = await prisma.orcamentoOficina.update({
    where: { id },
    data: { status },
    include: { cliente: true, itens: true },
  });

  return NextResponse.json({ orcamento: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const body = await req.json().catch(() => ({}));
  const motivo = String(body.motivo || searchParams.get('motivo') || '').trim();

  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });
  if (!motivo) {
    return NextResponse.json(
      { error: 'Informe a justificativa para excluir o orçamento.' },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();

  await prisma.orcamentoOficina.update({
    where: { id },
    data: {
      excluido: true,
      motivoExclusao: motivo,
      excluidoEm: new Date(),
      excluidoPor: user?.nome || 'Administrador',
    },
  });

  return NextResponse.json({ ok: true });
}
