import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tipo = searchParams.get('tipo') || 'all';
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  const [documentosRaw, clientes, locacoes] = await Promise.all([
    prisma.reciboFatura.findMany({
      where: tipo !== 'all' ? { tipo } : undefined,
      include: {
        cliente: true,
        locacao: { include: { equipamento: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.cliente.findMany({ orderBy: { razaoSocial: 'asc' } }),
    prisma.locacao.findMany({
      include: { cliente: true, equipamento: true },
      orderBy: { numeroLocacao: 'desc' },
    }),
  ]);

  const documentos = q
    ? documentosRaw.filter((d) =>
        `${d.numeroRecibo} ${d.cliente.razaoSocial} ${d.equipamentoNome || ''}`
          .toLowerCase()
          .includes(q)
      )
    : documentosRaw;

  return NextResponse.json({ documentos, clientes, locacoes });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    numeroRecibo,
    locacaoId,
    clienteId,
    equipamentoNome,
    tipo,
    periodoInicio,
    periodoFim,
    dataEmissao,
    dataVencimento,
    formaPagamento,
    valor,
    observacoes,
    status,
  } = body;

  if (!clienteId || !numeroRecibo) {
    return NextResponse.json(
      { error: 'Selecione o cliente e informe o número do documento.' },
      { status: 400 }
    );
  }

  const created = await prisma.reciboFatura.upsert({
    where: { numeroRecibo: String(numeroRecibo).trim() },
    create: {
      numeroRecibo: String(numeroRecibo).trim(),
      locacaoId: locacaoId || null,
      clienteId,
      equipamentoNome: equipamentoNome || null,
      tipo: tipo === 'recibo' ? 'recibo' : 'fatura',
      periodoInicio: periodoInicio || dataEmissao,
      periodoFim: periodoFim || dataVencimento,
      dataEmissao,
      dataVencimento,
      formaPagamento: formaPagamento || 'BOLETO',
      valor: Number(valor) || 0,
      observacoes: observacoes || null,
      status: status || (tipo === 'recibo' ? 'emitido' : 'salvo'),
    },
    update: {
      locacaoId: locacaoId || null,
      clienteId,
      equipamentoNome: equipamentoNome || null,
      tipo: tipo === 'recibo' ? 'recibo' : 'fatura',
      periodoInicio: periodoInicio || dataEmissao,
      periodoFim: periodoFim || dataVencimento,
      dataEmissao,
      dataVencimento,
      formaPagamento: formaPagamento || 'BOLETO',
      valor: Number(valor) || 0,
      observacoes: observacoes || null,
      status: status || (tipo === 'recibo' ? 'emitido' : 'salvo'),
    },
    include: {
      cliente: true,
      locacao: { include: { equipamento: true } },
    },
  });

  return NextResponse.json({ documento: created });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { id, status } = body;
  if (!id || !status) {
    return NextResponse.json({ error: 'ID e status obrigatórios.' }, { status: 400 });
  }

  const updated = await prisma.reciboFatura.update({
    where: { id },
    data: { status },
    include: { cliente: true, locacao: { include: { equipamento: true } } },
  });

  return NextResponse.json({ documento: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.reciboFatura.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
