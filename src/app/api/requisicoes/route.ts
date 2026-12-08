import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [requisicoes, usuarios] = await Promise.all([
    prisma.requisicaoOficina.findMany({
      include: {
        solicitante: { select: { id: true, nome: true, cargo: true } },
        itens: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.usuario.findMany({
      where: { ativo: true },
      orderBy: { createdAt: 'asc' },
      select: { id: true, nome: true, cargo: true },
    }),
  ]);

  return NextResponse.json({ requisicoes, usuarios });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { id, solicitanteId, dataSolicitacao, observacoes, itens } = body;

  if (!solicitanteId || !dataSolicitacao) {
    return NextResponse.json(
      { error: 'Selecione o solicitante e a data da solicitação.' },
      { status: 400 }
    );
  }

  const validItens = (Array.isArray(itens) ? itens : [])
    .filter((i) => i.item?.trim())
    .map((i) => ({
      item: String(i.item).trim(),
      quantidade: Math.max(1, Number(i.quantidade) || 1),
      dataItem: String(i.dataItem || dataSolicitacao),
      comprou: Boolean(i.comprou),
    }));

  if (id) {
    await prisma.requisicaoItem.deleteMany({ where: { requisicaoId: id } });
    const updated = await prisma.requisicaoOficina.update({
      where: { id },
      data: {
        solicitanteId,
        dataSolicitacao,
        observacoes: observacoes || null,
        itens: { create: validItens },
      },
      include: {
        solicitante: { select: { id: true, nome: true, cargo: true } },
        itens: true,
      },
    });
    return NextResponse.json({ requisicao: updated });
  }

  const created = await prisma.requisicaoOficina.create({
    data: {
      solicitanteId,
      dataSolicitacao,
      observacoes: observacoes || null,
      itens: { create: validItens },
    },
    include: {
      solicitante: { select: { id: true, nome: true, cargo: true } },
      itens: true,
    },
  });

  return NextResponse.json({ requisicao: created });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.requisicaoOficina.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
